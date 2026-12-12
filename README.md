# Mekanikverkstan

Bygg maskiner där en sak sätter igång nästa: ramper, kugghjul, dominobrickor och ballonger. Lös 20 banor från lätt till expert, eller bygg fritt.

![Mekanikverkstan](https://www.skolappar.org/images/6e7b98e413c6e9b3d6dd9b5bda4425de.png)

**Spela:** https://mekanikverkstan.skolappar.org · **På Skolappar:** [skolappar.org/app/mekanikverkstan](https://www.skolappar.org/app/mekanikverkstan) · öppen källkod (MIT)

## Om appen

Mekanikverkstan är ett fysikspel om kedjereaktioner för åk 3–6. På varje bana finns ett mål – oftast att få bollen i hinken – och ett par delar att bygga med. Barnet placerar delarna (dra, eller tryck på delen och sedan på planen), vrider dem med knappar och trycker Starta. Fysiken är riktig: tyngd, lutning, studs och knuffar avgör om maskinen fungerar. Går det inte får barnet ett tips och justerar.

De första banorna övar lutande plan och rullning, de mellersta kombinerar flera delar till en kedja, och de svåraste kräver att barnet planerar, provar och förbättrar en längre maskin – precis som teknikutvecklingens faser: undersökning, förslag, konstruktion och utprövning. Fritt bygge har alla delar.

Lgr22, teknik åk 4–6: mekanismer som överför och förstärker krafter (TK.4-6.2.2), teknikutvecklingsarbetets faser (TK.4-6.3.1) och egna konstruktioner med mekanismer (TK.4-6.3.2).

Fungerar utan ljud och utan internet när den har laddats. Inga konton, ingen reklam, inga uppgifter om barn.

## Läroplanen

Mekanikverkstan följer Lgr22 och tränar det här centrala innehållet:

- **Teknik, åk 4–6 – Tekniska lösningar:** Föremål som innehåller rörliga delar och hur de rörliga delarna är sammanfogade med hjälp av olika mekanismer för att överföra och förstärka krafter. (TK.4-6.2.2)
- **Teknik, åk 4–6 – Arbetsmetoder för utveckling av tekniska lösningar:** Teknikutvecklingsarbetets olika faser: identifiering av behov, undersökning, förslag till lösningar, konstruktion och utprövning. (TK.4-6.3.1)
- **Teknik, åk 4–6 – Arbetsmetoder för utveckling av tekniska lösningar:** Egna konstruktioner där man använder mekanismer, elektriska kopplingar samt hållfasta och stabila strukturer. (TK.4-6.3.2)

## Om Skolappar

Mekanikverkstan är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Mekanikverkstan körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
python3 -m http.server 8080
```

Det finns också en `Dockerfile` för att köra appen i en container.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
