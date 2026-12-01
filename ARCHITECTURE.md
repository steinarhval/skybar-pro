# Stemmelokalet (skybar-pro) – arkitektur

Oppdatert 30. november 2026.

## 1. Formål

Stemmelokalet er et nettbasert live-verktøy for undervisning: foreleseren styrer spørsmål, deltakerne svarer via mobil, og aggregerte resultater vises på plenumsskjerm. Multi (flervalg) er hovedmodus.

## 2. Prinsipper

- Fungerende kode er fasit; stabilitet fremfor nye funksjoner.
- Enkelt fremfor avansert. Live-bruk fremfor historikk.
- Minimer datalagring og unngå innsamling av identifiserende opplysninger fra deltakerne. Tekniske klient-ID-er og eventuell fritekst må likevel behandles med omtanke.
- Konservative, små, testbare endringer.

## 3. Roller

- `kontroll.html`: foreleser logger inn, starter og avslutter sesjon, velger modus og spørsmål, starter runder og styrer resultatvisning og nye runder.
- `display.html`: viser spørsmål, QR-kode/join-kode, antall svar og aggregerte resultater; ingen kontrollfunksjoner.
- `innhenting.html`: deltakere svarer via mobil; én stemme per clientId per runde.
- `join.html`: alternativ inngang via manuell join-kode.

## 4. Kjerneflyt

1. Start sesjon og generer joinCode.
2. Deltakerne kobler seg til via QR-kode eller join-kode.
3. Velg spørsmål og modus, start runde med ny roundId.
4. Samle inn svar (collect).
5. Vis eller skjul resultater (results/collect).
6. Start ny runde eller avslutt sesjonen.

## 5. Firestore-struktur (eksisterende)

- `owners/{ownerId}`: activeSessionId, activeJoinCode.
- `joinCodes/{joinCode}`: sessionId, ownerId, active.
- `sessions/{sessionId}`: eier, status, tidsstempler og eksisterende metadata (saveResults, programId). Sistnevnte er ikke nødvendige for live-bruk og er kandidater for fjerning.
- `sessions/{sessionId}/state/live`: status, mode, roundId, question, controllerId, controllerLeaseUntil.
- `sessions/{sessionId}/rounds/{roundId}/votes/{clientId}`: value, mode, createdAt.
- `sessions/{sessionId}/rounds/{roundId}/agg/live`: n og modusavhengige counts, sum/count, texts eller freq.

## 6. Viktige mekanismer

- Vote-lock: Firestore-transaksjon sikrer én stemme per klient-ID per runde.
- Controller lease: hindrer konflikt mellom kontrollere.
- Reconnect: klientene kan koble seg til igjen.
- Serverbasert opptelling: Cloud Function `onVoteCreated` aggregerer stemmer; display leser resultatdokumentet. Klientene skal ikke selv skrive aggregater.
- Firestore Rules beskytter tilgang og skriveoperasjoner.
- Tekniske ID-er og diagnostikk beholdes.

## 7. Moduser

Multi er hovedprioritet. Eksisterende likert, open og wordcloud beholdes så lenge de ikke skaper konkrete problemer. Ingen nye moduser planlegges.

## 8. UI og styling

Display skal være rent og tydelig; kontrollpanelet funksjonelt; innhenting enkel og mobilvennlig. Statisk styling i app.css, HTML for struktur, JavaScript for logikk. Inline-stil kun ved behov, eksempelvis dynamiske søyler.

## 9. Dataprinsipper

**Mål:** Stemmer og resultater skal kun beholdes så lenge de trengs for live-bruk. Ingen permanent historikk eller resultatarkiv.

**Dagens status:** Cloud Functions `onRoundChanged`, `onSessionEnded` og `cleanupInactiveSessions` rydder tidligere runder, avsluttede sesjoner og inaktive sesjoner (24 timer).

**Videreføring:** Bevar aktiv sesjon, vote-lock og reconnect; nye sesjonsdata må inkluderes i oppryddingen.

## 10. Drift

Firebase-prosjekt skybar-pro med Cloud Firestore, Authentication og Cloud Functions. Brukerflatene brukes via GitHub Pages; eksisterende GitHub Actions deployer også Firebase Hosting, Functions og Rules. Blaze med aktiv fakturering er nødvendig for eksisterende Cloud Functions-arkitektur. Overvåk kostnader; budsjettvarsler er ikke kostnadstak.

24. november 2026: Live-opptelling gjenopprettet etter reaktivering av fakturering og overgang fra Spark til Blaze, uten kodeendring.

## 11. Avgrensning

Steg 7 er skrinlagt: ingen programbibliotek, lagring/gjenbruk av spørsmålssett, deling av opplegg, eksport eller resultathistorikk. Nye funksjoner krever konkret behov. Teknisk midlertidig lagring er fortsatt nødvendig for live-innsamling.

## 12. Felles designsystem (D1–D3)

- `app.css` er felles kilde til statisk styling for alle HTML-sider. Gjenbruk eksisterende variabler, paneler og knapperegler; nye verdier defineres sentralt, ikke i lokale style-blokker.
- Layout bruker CSS Grid og responsive bruddpunkter. Kontrollknapper med skiftende tekst har fast geometri ved samme skjermbredde. Unngå layoutforskyvninger ved toggling og statusoppdatering.
- Kontrollpanelet har tre hovedområder: økt/deling, spørsmålsredigering og avstemningsstatus. Start/avslutt økt er én knapp i toppmenyen; avslutning krever bekreftelse. Spørsmålsutkast beholdes ved status- og aggregatoppdateringer.
- `participant-ui.js` beholdes for deltakersiden. Deltakerforhåndsvisning og mobil-/PC-toggle er fjernet fra kontrollpanelet. I stedet vises faktisk `display.html` i en skalert, ikke-interaktiv iframe. Den lastes kun ved aktiv økt og avlastes ved avslutning eller tapt tilgang; den bruker eksisterende lyttere og medfører ekstra Firestore-lesninger.
- På vanlige PC-skjermer prioriteres tre kompakte paneler uten sidescrolling. Mange svaralternativer kan rulles i selve listen. Små skjermer bruker responsiv layout med vanlig scrolling. Deltakerkoden er diskret og kopierbar; `join.html` beholdes som reserveinngang.
- Deltakerantall (presence) er valgt bort. Registrerte svar leses fra eksisterende aggregat for aktiv runde; ikke tolk dette som antall tilkoblede klienter.
