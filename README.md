# Mandatkollen

Mandatkollen är ett verktyg för att underlätta för medborgare, journalister och analytiker att visualisera och dra slutsatser kring de parlamentariska effekterna av olika hypotetiska valresultat.
Du får gärna använda skärmdumpar från Mandatkollen i egna poster och artiklar så länge du anger källan.

## Så funkar det

I visualiseringen fördelas mandaten över Riksdagens 349 platser utifrån ett hypotetiskt valresultat som du bestämmer. Om du flyttar ett reglage för ett parti så anpassas alla de andra partiernas andelar proportionerligt.
Om ett parti hamnar under riksdagsspärren på 4 procent så tilldelas de inga mandat.
Fördelningen av mandat är justerade enligt 2018 års regler för mandatfördelning.
Har du förslag på hur vi kan förbättra den här tjänsten? Kontakta Andreas Lindqvist på andreas.lindqvist@iteam.se.

## Underlag

Röstresultatet som visas initialt är valresultatet efter 2022 års val. Källa: val.se

## Hjälp till

Om du har förbättringsförslag kan du antingen lägga till en [issue](../../issues/) eller göra en [pull request](../../pulls/) via Github.

## Utvecklingsmiljö

För att få igång utecklingsmiljön lokalt behöver du bara köra följande kommandon

    npm install
    npm run dev

Vi använder oss av Vite som bygger och slår ihop alla js och css filer till ett paket.

## Drift

Sajten kör i Iteams Kuberneteskluster kluster1 sedan 2026-12-03.

- Vid push till `main` höjer Github Actions versionen och bygger imagen `ghcr.io/iteam1337/mandatkollen:<version>`.
- En ny version driftsätts genom en merge request i Iteams repo för klustret, som byter versionen. FluxCD lägger sedan på den. Inget driftsätts automatiskt.
- Kontroll efter driftsättning: `curl https://www.mandatkollen.se/version.json` visar version och commit. `/healthz` svarar `ok`.

Imagen kör utan root på port 8080. Prova den lokalt:

    docker build -t mandatkollen .
    docker run --rm -p 8080:8080 mandatkollen

Mappen `k8s/` är från en tidigare driftmiljö och används inte längre. `docker-compose.yml` användes av den tidigare driften hos Elestio.

## Avsändare

Iteam
Lennox PR

## Licens

MIT Copyright (c) 2024 Iteam Solutions AB
