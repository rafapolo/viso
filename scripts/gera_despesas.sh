#!/usr/bin/env bash
# Regera public/despesas.parquet a partir do espelho rodado (beelink):
# br_camara_dados_abertos.despesa, legislatura atual (competência 2023 em diante), só as colunas que o app usa.
#   scripts/gera_despesas.sh            gera, confere e troca o arquivo
#   MAX_MB=15 scripts/gera_despesas.sh  teto de tamanho (padrão 15 MB): acima dele o arquivo novo é recusado
# Se passar do teto, encurtar o recorte (ANO_INICIO) em vez de subir o limite: o app baixa o arquivo inteiro.
set -euo pipefail
cd "$(dirname "$0")/.."
HOST="${BEELINK_HOST:-beelink}"
ANO_INICIO="${ANO_INICIO:-2023}"
MAX_MB="${MAX_MB:-15}"
REMOTO="scrap_tmp/viso/despesas.parquet"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT

ssh "$HOST" "mkdir -p ~/scrap_tmp/viso && ~/bin/duckdb -init /dev/null -c \"SET enable_progress_bar=false;
COPY (SELECT nome_parlamentar, sigla_partido, fornecedor, categoria_despesa, subcategoria_despesa,
             valor_liquido, data_emissao, ano_competencia
      FROM read_parquet('~/rodado/br_camara_dados_abertos/despesa/*.parquet')
      WHERE ano_competencia >= $ANO_INICIO
      ORDER BY ano_competencia, nome_parlamentar, data_emissao)
TO '\$HOME/$REMOTO' (FORMAT parquet, COMPRESSION zstd)\""
scp -q "$HOST:$REMOTO" "$TMP/despesas.parquet"

bytes=$(wc -c < "$TMP/despesas.parquet" | tr -d ' ')
limite=$((MAX_MB * 1024 * 1024))
if [ "$bytes" -gt "$limite" ]; then
  echo "recusado: despesas.parquet teria $((bytes / 1048576)) MB, acima do teto de $MAX_MB MB — public/ ficou como estava" >&2
  exit 1
fi

duckdb -csv -c "SELECT ano_competencia, count(*) linhas, round(sum(valor_liquido)) valor
                FROM '$TMP/despesas.parquet' GROUP BY 1 ORDER BY 1"
mv "$TMP/despesas.parquet" public/despesas.parquet
echo "public/despesas.parquet: $(awk -v b="$bytes" 'BEGIN { printf "%.1f", b / 1048576 }') MB (teto $MAX_MB MB)"
