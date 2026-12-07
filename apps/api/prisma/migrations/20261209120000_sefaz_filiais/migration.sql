-- Captura de CT-e por CNPJ (matriz e filiais): primeira leitura completa de cada CNPJ novo.
ALTER TABLE "freight_sefaz_configs" ADD COLUMN "catchUp" BOOLEAN NOT NULL DEFAULT false;
