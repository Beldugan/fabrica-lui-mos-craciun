# 🎅 Fabrica lui Moș Crăciun · Santa's Factory

Joc 3D de inginerie pentru Eva (Year 4), în **română și engleză**. Eva construiește linii automate cu **drag-and-drop**: benzi, senzori, balanțe, macarale cu scripeți, brațe robotice. Apoi le pornește și se întrece cu fabrica rivală.

Merge fără internet: dublu-click pe `index.html`.

## Ce conține

| Secțiunea | Ce face Eva | Ce învață |
|---|---|---|
| 🏭 **Comenzile** | 12 comenzi tot mai grele, fiecare cu 4 stele: livrat, mai rapid decât rivalii, fără greșeli, economic | proiectează → testează → îmbunătățește |
| 🎲 **Comenzi-surpriză** | 5 dificultăți × 9999 de numere; același număr dă mereu aceeași comandă, bun pentru dueluri | planificare fără rețetă |
| 🔬 **Laborator** | 6 provocări cu scripeți, 8 cu pârghia, 6 cu porți logice | forță și drum, masă × distanță, ȘI / SAU / NU |
| 🦘 **Problema zilei** | 8 probleme în stil Kangaroo, cu explicații | raționament |
| 📒 **Caietul de încercări** | ultimele 8 încercări la fiecare comandă: timp, cost, greșeli | compararea datelor |

## Cele 13 piese
Bandă · bandă rapidă · senzor programabil (DACĂ–ATUNCI–ALTFEL) · balanță cu pârghie · divizor cu raport · mașină de ambalat · mașină de funde · vopsitorie · atelier de reparații · stație de asamblare · braț robotic · macara cu scripeți · ladă de reciclare

## Comenzi

| Acțiune | Cum |
|---|---|
| Pui o mașină | o tragi din paletă pe podea |
| Desenezi o bandă | atingi „Bandă”, apoi tragi traseul pe podea; **Esc** când termini |
| Rotești | **R** (Shift+R invers) |
| Setezi o piesă | click pe ea |
| Muți o piesă / o scoți | o tragi în alt loc / o tragi înapoi în paletă sau **Delete** |
| Anulezi | **Ctrl+Z** sau ↶ |
| Pornești / pauză | **Spațiu** |
| Camera | trage podeaua goală = rotești · rotița = zoom · click dreapta + trage = muți |
| 🔥 | arată unde s-a făcut coadă |

## Eva și Profesorul
Sus în meniu alegi cine joacă. Fiecare are proiectele, stelele și recordurile lui, iar după fiecare victorie apare **duelul** scorurilor. În profilul **Profesorul** toate comenzile sunt deblocate și butonul 🔑 pune pe hală o soluție completă. Atenție: soluția înlocuiește proiectul din profilul Profesorului, nu pe al Evei.

Scor = 1000 + 10 × secundele câștigate față de rivali + 5 × monedele rămase − 50 × greșeli.

## Variante de adresă
`?lang=en` engleză · `?lite` grafică ușoară pentru calculatoare lente · `?tot` toate comenzile deblocate

Progresul se salvează în browserul de pe calculatorul unde se joacă.

## Simplificări făcute intenționat
g = 10 N/kg · scripeții nu au frecare și greutate proprie · balanța are brațul cadoului de 2 pași · puterile și prețurile sunt alese pentru joc.

## Publicare
Urci **conținutul** folderului într-un repo `fabrica-lui-mos-craciun`, apoi Settings → Pages → Deploy from a branch → `main` / root.

Grafica 3D folosește Three.js (licență MIT, inclus în `assets/vendor`).
