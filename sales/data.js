// Every fact the sales tool may use. "q" is copied word for word from the case study page.
// " … " joins two quotes from the same page.
// "careful" is shown to the rep when the source is weaker than it looks.
// Run `python3 sales/check.py` to confirm that every quote is still on its page.
const CS = "https://luminovo.com/customers/case-studies/";
const DATA = {
 checked: "2026-12-24",
 stories: [
  {id:"datalink-revenue-growth", name:"Datalink Electronics", type:"EMS", region:"UK", size:null, ind:["industrial","aero","medical","auto"], facts:[
   {tags:["slow","tenure"], en:"Datalink Electronics had people with 34 years on the job, and most of the team was running production quotes by the end of the first week.", de:"Bei Datalink Electronics gab es Mitarbeitende mit 34 Jahren Betriebszugehörigkeit, und der Großteil des Teams hat am Ende der ersten Woche produktive Angebote erstellt.", q:"Datalink Electronics had team members with 34 years of tenure … most of the team was running production quotes by the end of the first week", careful:"The same page says the harder part was cultural, not technical. Expect that conversation."},
   {tags:["speed","win"], en:"Datalink Electronics now turns about 63% of its quotes into orders.", de:"Datalink Electronics macht heute aus rund 63 % seiner Angebote Aufträge.", q:"We’re now converting about 63% of our quotes"}]},
  {id:"trilogy-net", name:"Trilogy-Net", type:"EMS", region:"US", size:[200,500], ind:["industrial"], facts:[
   {tags:["slow","notime"], en:"Trilogy-Net, a US contract manufacturer, needed 10 days after the decision to connect its suppliers and onboard new users.", de:"Trilogy-Net, ein Auftragsfertiger in den USA, brauchte nach der Entscheidung 10 Tage, um die Lieferanten anzubinden und neue Nutzer einzuarbeiten.", q:"it only took 10 days to set up the desired supplier API integrations and onboard new users", careful:"The headline of the same page says four weeks. Say \"weeks, not months\" if you are asked for one number."},
   {tags:["speed"], en:"Trilogy-Net cut complex quotes from 10 days to 1 day.", de:"Trilogy-Net hat komplexe Angebote von 10 Tagen auf 1 Tag verkürzt.", q:"reduced their average turnaround time for complex quotes from 10 days to 1 day"}]},
  {id:"visatronic", name:"VISATRONIC", type:"EMS", region:"DACH", size:null, ind:["industrial"], facts:[
   {tags:["slow","notime"], en:"VISATRONIC processed its first customer requests in Luminovo in less than four weeks.", de:"VISATRONIC hat die ersten Kundenanfragen nach weniger als vier Wochen in Luminovo bearbeitet.", q:"within less than 4 weeks, the first customer requests could be processed", careful:"VISATRONIC builds electronics for others. Say so if you talk to a company with its own product."}]},
  {id:"indak-manufacturing", name:"Indak Manufacturing", type:"EMS", region:"US", size:[300,300], ind:["industrial","auto"], facts:[
   {tags:["speed","excel"], en:"Indak, a US manufacturer with roughly 300 people, went from four to six weeks for complex quotes to a few days.", de:"Indak, ein US-Fertiger mit rund 300 Mitarbeitenden, braucht für komplexe Angebote statt vier bis sechs Wochen nur noch wenige Tage.", q:"Circuit board assembly quotes that used to take four to six weeks now come back in days"}]},
  {id:"omega-ems", name:"Omega EMS", type:"EMS", region:"US", size:[185,185], ind:["aero","medical","industrial"], facts:[
   {tags:["tenure","trust","excel"], en:"At Omega EMS the tool covers about 95% of material requirements and flags the exceptions that need a person.", de:"Bei Omega EMS deckt das Tool rund 95 % des Materialbedarfs ab und markiert die Ausnahmen, die ein Mensch prüfen muss.", q:"flagging only the exceptions that genuinely need human attention"}]},
  {id:"nova-engineering", name:"Nova Engineering", type:"EMS", region:"US", size:[600,600], ind:["industrial"], facts:[
   {tags:["quotetool"], en:"Nova Engineering replaced its old quoting software and no longer reformats customer BOMs before importing them.", de:"Nova Engineering hat seine alte Angebotssoftware ersetzt und muss Kundenstücklisten vor dem Import nicht mehr umformatieren.", q:"we don’t need to pre-format the customer’s BOMs"}]},
  {id:"esw", name:"esw", type:"EMS", region:"DACH", size:null, ind:["industrial","medical","auto"], facts:[
   {tags:["quotetool"], en:"esw replaced its previous software and reports 50% time savings against it.", de:"esw hat seine bisherige Software ersetzt und berichtet von 50 % Zeitersparnis im Vergleich dazu.", q:"Significant time savings of 50% compared to the previous software"}]},
  {id:"ihlemann", name:"Ihlemann", type:"EMS", region:"DACH", size:[230,230], ind:["industrial","medical","auto"], facts:[
   {tags:["speed","excel"], en:"Ihlemann, with 230 people, now quotes in two or three days.", de:"Ihlemann mit 230 Mitarbeitenden erstellt Angebote heute in zwei bis drei Tagen.", q:"Today, with Luminovo we deliver customers a quote in two or three days", careful:"The page gives the old time as both \"3 to 6 weeks\" and \"3 to 4 weeks\". Quote only the new time."}]},
  {id:"jopp-electronics", name:"Jopp Electronics", type:"EMS", region:"DACH", size:[65,65], ind:["industrial","medical","auto"], facts:[
   {tags:["speed"], en:"Jopp Electronics now handles four to five projects in parallel instead of one a month.", de:"Jopp Electronics bearbeitet heute vier bis fünf Projekte parallel statt eines pro Monat.", q:"We can now handle four to five projects in parallel, instead of one project per month"},
   {tags:["toosmall"], en:"Jopp Electronics has 65 people. It now handles four to five projects in parallel instead of one a month.", de:"Jopp Electronics hat 65 Mitarbeitende und bearbeitet heute vier bis fünf Projekte parallel statt eines pro Monat.", q:"With 65 employees and demanding customers … We can now handle four to five projects in parallel, instead of one project per month", careful:"Jopp belongs to a larger group. It is not a small independent company."}]},
  {id:"zollner-elektronik", name:"Zollner Elektronik", type:"EMS", region:"DACH", size:[13000,13000], ind:["auto","aero","industrial","medical"], facts:[
   {tags:["inhouse"], en:"Zollner, one of the world's largest contract manufacturers, chose Luminovo for its prototype requests instead of building its own software.", de:"Zollner, einer der größten Auftragsfertiger der Welt, hat sich bei Prototypen-Anfragen für Luminovo entschieden, statt eigene Software zu bauen.", q:"building software in-house, Zollner chose Luminovo as a ready-to-go, cloud-based RFQ platform … Zollner Elektronik AG is one of the world’s largest EMS providers", careful:"This is about prototype requests, not all of Zollner's quotes."}]},
  {id:"grossenbacher-systeme-ag", name:"Grossenbacher Systeme", type:"EMS", region:"DACH", size:[55,55], ind:["medical","industrial"], facts:[
   {tags:["audit","medical"], en:"Grossenbacher Systeme, an ISO 13485 certified contract manufacturer for medical electronics, can now evaluate its suppliers on demand instead of once a year.", de:"Grossenbacher Systeme, ein nach ISO 13485 zertifizierter Auftragsfertiger für Medizinelektronik, kann seine Lieferanten jetzt jederzeit bewerten statt einmal im Jahr.", q:"Grossenbacher is ISO 13485 and FDA certified … replaced a week-long annual process of SAP exports and Excel consolidation with on-demand evaluations", careful:"A contract manufacturer, not a device maker. The certificate is theirs and the page does not say Luminovo helped them get it or pass an audit."},
   {tags:["erp"], en:"Grossenbacher Systeme, a contract manufacturer, used to spend about a week every year exporting supplier data from SAP and preparing it in Excel. Now it can evaluate its suppliers at any time.", de:"Grossenbacher Systeme, ein Auftragsfertiger, hat früher einmal im Jahr rund eine Woche lang Lieferantendaten aus SAP exportiert und in Excel aufbereitet. Heute lassen sich die Lieferanten jederzeit bewerten.", q:"replaced a week-long annual process of SAP exports and Excel consolidation with on-demand evaluations", careful:"This is about evaluating suppliers, not about quotes or costs. The page does not say that SAP was replaced."}]},
  {id:"tq-group", name:"TQ Group", type:"EMS", region:"DACH", size:[2000,2000], ind:["medical","aero","energy"], facts:[
   {tags:["audit"], en:"TQ Group faces customer audits almost every week and describes itself as audit-ready at any time without preparation.", de:"Die TQ-Group hat fast jede Woche Kundenaudits und beschreibt sich als jederzeit auditbereit, ohne Vorbereitung.", q:"audit readiness is available at any time without preparation", careful:"Audit-ready is not the same as audit passed. The page reports no audit result."},
   {tags:["join"], en:"At TQ Group, every supplier that has joined so far has accepted the new process.", de:"Bei der TQ-Group haben alle Lieferanten, die bisher dabei sind, den neuen Ablauf akzeptiert.", q:"100% of suppliers onboarded so far have accepted the new process without exception", careful:"This counts only suppliers who already joined. The page does not say how many were asked."}]},
  {id:"leuze", name:"Leuze", type:"OEM", region:"DACH", size:[1500,1500], ind:["sensors","industrial"], facts:[
   {tags:["latecost","excel"], en:"Leuze, a sensor maker in Baden-Württemberg, often got exact costs only once the design was finished. Now it has the manufacturing cost of its electronics within 24 hours, before the project begins.", de:"Leuze, ein Sensorhersteller aus Baden-Württemberg, kannte die genauen Kosten früher oft erst nach Abschluss der Entwicklung. Heute liegen die Herstellkosten der Elektronik innerhalb von 24 Stunden vor, noch bevor das Projekt beginnt.", q:"precise cost calculations often weren’t finalized until the product design was complete … are now available within 24 hours rather than weeks"},
   {tags:["savings","booked"], en:"On one sensor project, Leuze's analysis showed that production costs could be 17% lower.", de:"Bei einem Sensorprojekt zeigte die Analyse von Leuze, dass die Produktionskosten um 17 % niedriger sein könnten.", q:"they could achieve a 17% reduction in production costs", careful:"One project, and savings found, not savings booked. Do not say \"Leuze saved 17%\"."},
   {tags:["goodprice"], en:"Leuze checked 44 items worth €500,000 and found that it could pay 10% less than its past average prices.", de:"Leuze hat 44 Artikel im Wert von 500.000 € geprüft und gegenüber den bisherigen Durchschnittspreisen ein Sparpotenzial von 10 % gefunden.", q:"An initial benchmark of 44 items with a €500,000 volume revealed a 10% savings potential compared to historical averages", careful:"Found, not saved. It was one first comparison."}]},
  {id:"ids-imaging-developments-systems", name:"IDS", type:"OEM", region:"DACH", size:[300,300], ind:["industrial","sensors"], facts:[
   {tags:["risktool"], en:"IDS, a camera maker in Baden-Württemberg, already used SiliconExpert for risk and compliance. It kept that data and now works with it inside Luminovo.", de:"IDS, ein Kamerahersteller aus Baden-Württemberg, hatte SiliconExpert für Risiko und Compliance schon im Einsatz. Die Daten sind geblieben und werden jetzt direkt in Luminovo genutzt.", q:"IDS had SiliconExpert already in use to manage compliance and obsolescence topics … the integration of SiliconExpert into the Luminovo platform", careful:"This proves it for SiliconExpert only. Ask which tool they have before you promise a connection."}]},
  {id:"alps-alpine", name:"Alps Alpine", type:"OEM", region:"Japan", size:[25900,25900], ind:["auto","consumer","industrial"], facts:[
   {tags:["roi","savings"], en:"Alps Alpine started in April 2026, and by December its case study said the first projects had more than paid for the change.", de:"Alps Alpine hat im April 2026 begonnen, und im Dezember hieß es in der Fallstudie, die ersten Projekte hätten die Umstellung mehr als bezahlt.", q:"The team started in April 2026, and the first projects have more than paid for the change", careful:"The savings were found over a product lifetime (up to €1 million). The page does not say how much has already been realized. Not a medical company."}]},
  {id:"swoboda", name:"Swoboda", type:"OEM", region:"DACH", size:[3000,3000], ind:["auto","sensors","industrial"], facts:[
   {tags:["risk"], en:"Swoboda, a supplier of automotive sensors and assemblies, needs about half the time for a risk analysis.", de:"Swoboda, ein Zulieferer für Sensoren und Baugruppen in der Automobilindustrie, braucht für eine Risikoanalyse etwa halb so lange.", q:"Risk analyses for customer inquiries take around half as long"}]},
  {id:"fluidra", name:"Fluidra", type:"OEM", region:"EU", size:[6500,6500], ind:["consumer","industrial"], facts:[
   {tags:["suppliers"], en:"Fluidra reduced its electronics distributors from 95 to around 60.", de:"Fluidra hat die Zahl seiner Elektronik-Distributoren von 95 auf rund 60 reduziert.", q:"consolidated its electronics distributor base from 95 to around 60"},
   {tags:["viaems"], en:"Fluidra's assemblies are built by contract manufacturers. It can compare the costs they report with its own supplier prices, and challenge a price that looks too high.", de:"Die Baugruppen von Fluidra werden von Auftragsfertigern gebaut. Fluidra kann deren gemeldete Kosten mit den eigenen Lieferantenpreisen vergleichen und einen Preis hinterfragen, der zu hoch wirkt.", q:"the EMS partners who produce its assemblies … Pricing data from the supplier base can be cross-referenced against EMS-reported costs", careful:"The page says they can do this. It does not say what it saved them."}]},
  {id:"digiproces", name:"DigiProces", type:"EMS", region:"EU", size:[900,900], ind:["auto","medical","industrial"], facts:[
   {tags:["trust","ai"], en:"DigiProces lets its own AI assistants ask questions directly in Luminovo.", de:"DigiProces lässt seine eigenen KI-Assistenten direkt in Luminovo Fragen stellen.", q:"Now we can just talk to the system and ask questions"}]}
 ],
 industries: {ems:["EMS provider (contract manufacturer)","EMS"], sensors:["Sensors and measurement","OEM"], industrial:["Industrial automation","OEM"], medical:["Medical devices","OEM"], auto:["Automotive","OEM"], aero:["Aerospace and defense","OEM"], consumer:["Consumer and home","OEM"], energy:["Energy and transportation","OEM"]},
 // What the buyer says, in English or German. The first match with the highest weight leads the answer.
 objections: [
  {id:"security", w:9, stop:true, re:/defen[sc]e data|\bitar\b|\bsecurity\b|sicherheit|leave (the|our) (building|company|country)|patient|(see|access|store|share|keep|train)\w*\b.{0,25}\bour (data|parts lists?|boms?)|(sieht|sehen|speicher\w*|zugriff|weiterge\w*).{0,25}unsere[nr]? (daten|stücklisten?)|personal data|personenbezogen|\bnda\b|on.prem|\bcloud\b|\bserver\b|gdpr|dsgvo|datenschutz|confidential|vertraulich|data protection/i, label:"Security or data protection",
   person:["Hand it to the person who owns security. Export-controlled and defense data is a legal question, not a sales one.","You can send the public security page (luminovo.com/platform/security). Don't explain or promise anything beyond it."]},
  {id:"reference", w:1, re:/reference|referen[zc]|who else|wer sonst|case stud|customers like (us|me)|kunden wie/i, label:"They want a reference",
   ack:["You want to know who else in your world works this way.","Sie möchten wissen, wer in Ihrem Umfeld so arbeitet."],
   ask:["What would you want to know from them?","Was würden Sie dort gern erfahren?"],
   person:["A public story is not a reference call. Ask customer success before you offer one."]},
  {id:"latecost", w:5, re:/(cost|kosten|price|preis).*(finish|late|after|too late|fertig|spät|ende|abgeschlossen)|(finish|late|fertig|spät|abgeschlossen).*(cost|kosten)|design.to.cost/i, label:"They see the cost too late",
   ack:["You don't need a second risk tool. You need the cost while the design can still change.","Sie brauchen kein zweites Risikotool. Sie brauchen die Kosten, solange sich das Design noch ändern lässt."],
   ackAlone:["The cost has to be visible while the design can still change.","Die Kosten müssen sichtbar sein, solange sich das Design noch ändern lässt."],
   ask:["Which project in development right now would you most like to have a cost for this week?","Für welches laufende Entwicklungsprojekt hätten Sie die Kosten am liebsten noch diese Woche?"],
   person:["A solutions engineer should join before the demo, so it runs on one of their real BOMs."]},
  {id:"tenure", w:5, re:/by heart|know every|auswendig|kennen jede|years of experience|jahre.*erfahrung|estimators? know|our (people|experts|estimators) (already )?know/i, label:"Their people already know the parts",
   ack:["What your people know is worth protecting. So let's talk about their first week, not about our software.","Das Wissen Ihrer Leute ist es wert, geschützt zu werden. Reden wir also über ihre erste Woche und nicht über unsere Software."],
   ask:["What would your team have to see in the first week to say it isn't slowing them down?","Was müsste Ihr Team in der ersten Woche sehen, um zu sagen: Das bremst uns nicht?"],
   person:["Customer success should confirm a realistic start plan before anyone promises a date.","Invite the estimators to the demo. They decide whether this gets used."]},
  {id:"slow", w:4, re:/slow (us|them|me|everything|down)|half a year|months to|rollout|roll-out|implement|onboard|learn|training|einführung|einarbeit|bremst|halbes jahr|monate/i, label:"They fear a slow rollout",
   ack:["Half a year would be a good reason to say no. The published stories talk about weeks.","Ein halbes Jahr wäre ein guter Grund für ein Nein. In den veröffentlichten Beispielen geht es um Wochen."],
   ask:["Which systems and suppliers would have to be connected on day one?","Welche Systeme und Lieferanten müssten am ersten Tag angebunden sein?"],
   person:["Customer success should confirm a realistic start plan before anyone promises a date."]},
  {id:"risktool", w:3, re:/risk tool|risikotool|risk software|siliconexpert|z2data|already (have|use) .*(risk|compliance)|haben (schon|bereits).*(risiko|tool)/i, label:"They already have a risk tool",
   ack:["Then keep it. The question is what it doesn't show you.","Dann behalten Sie es. Die Frage ist, was es Ihnen nicht zeigt."],
   ask:["Which tool is it, and what do you still work out by hand?","Welches Tool ist das, und was rechnen Sie trotzdem noch von Hand?"],
   person:["Find out which risk tool they use. A connection is only proven publicly for SiliconExpert."]},
  {id:"audit", w:4, re:/audit|iso ?13485|fda|mdr\b|zertifi|certif/i, label:"They want proof for audits", proof:"audit",
   ack:["Then let's look at the records your auditor asks for.","Dann schauen wir uns die Nachweise an, nach denen Ihr Auditor fragt."],
   ask:["Which record took you the longest to find in your last audit?","Welchen Nachweis haben Sie beim letzten Audit am längsten gesucht?"],
   person:["Quality and compliance questions go to someone who can answer for the product. No rep promises an audit result."]},
  {id:"booked", w:7, always:true, instead:"audit", re:/real (money|savings?)|savings?.{0,15}real\b|on paper|auf dem papier|wirklich (gespart|eingespart)|echte[ns]? (einsparung|ersparnis|geld)|(glaub|bezweif|believe|doubt)\w*.{0,45}(sav(e|ing)|spar)|(savings?|einsparung\w*|ersparnis\w*).*(finance|\bcfo\b|controlling|believe|accept|finanz|glaub|anerkenn)|(finance|\bcfo\b|controlling|auditors?|finanz\w*).*(savings?|einsparung\w*|ersparnis\w*)/i, label:"They doubt that the savings are real", proof:"booked savings",
   ack:["Savings on a screen are not money in the bank.","Einsparungen auf einem Bildschirm sind noch kein Geld auf dem Konto."],
   ask:["Which savings would your finance team count?","Welche Einsparungen würde Ihre Finanzabteilung gelten lassen?"],
   person:["Say \"found\", never \"saved\". Ask customer success if a customer's finance team would take a call."]},
  {id:"viaems", w:5, re:/(through|via|from|with|to|über|bei|von) (our|the|an?|unsere[nmr]?|eine[nmr]?|den|dem) .{0,20}(contract manufacturers?|\bems\b|auftragsfertiger\w*|bestücker\w*|lohnfertiger\w*)|(contract manufacturers?|\bems\b|auftragsfertiger|bestücker|lohnfertiger)( provider| partner)? (buys?|does|handles?|orders?|kauft|macht|bestellt|kümmert)/i, label:"Their contract manufacturer buys the parts",
   ack:["Then you see one price for the whole board. The question is what is inside it.","Dann sehen Sie einen Preis für die ganze Baugruppe. Die Frage ist, was darin steckt."],
   ask:["For which board would you most like to know what the parts cost?","Bei welcher Baugruppe wüssten Sie am liebsten, was die Teile kosten?"],
   person:["Never talk down their contract manufacturer. It may be a Luminovo customer too."]},
  {id:"notime", w:4, re:/no (time|capacity|resources)|too busy|another project|not this year|(wait|until|back|again|maybe|perhaps|talk|start).{0,25}next year|^next year|new erp|keine (zeit|kapazität\w*|ressourcen)|noch ein(en)? projekt|dieses jahr nicht|(erst|wieder|vielleicht|melden|reden).{0,25}nächstes jahr|^nächstes jahr|neues erp|(don.t|do not|doesn.t|haven.t) have (the |any |enough )?(time|capacity|people|resources)|\bwait (a|an|another|until|for)\b|before summer|after summer|later this year|warten (wir |lieber |noch )|(lieber|erst|noch) .{0,20}warten/i, label:"They have no time for a project",
   ack:["If your team has no room for a big project, don't start one. Let's look at the smallest start that helps.","Wenn Ihr Team keine Luft für ein großes Projekt hat, starten Sie keines. Schauen wir uns den kleinsten Start an, der hilft."],
   ask:["Which part of the work costs your team the most time today?","Welcher Teil der Arbeit kostet Ihr Team heute am meisten Zeit?"],
   person:["Customer success should confirm a realistic start plan before anyone promises a date."]},
  {id:"roi", w:4, re:/money back|payback|pay (for )?itself|return on|\broi\b|amorti|rechnet sich|geld zurück|within a year|innerhalb eines jahres|too expensive|zu teuer|budget|prices?\b.{0,15}too high|too high.{0,12}price|preis.{0,20}zu hoch|costs? too much|kostet (uns )?zu viel|can.t afford/i, label:"They want the money back quickly", proof:"payback",
   ack:["Then let's calculate it with your numbers, not ours.","Dann rechnen wir es mit Ihren Zahlen, nicht mit unseren."],
   ask:["What would have to be true after twelve months for you to call it a good decision?","Was müsste nach zwölf Monaten eingetreten sein, damit Sie von einer guten Entscheidung sprechen?"],
   person:["Build the business case together with the buyer. Do not send a payback time that is not theirs."]},
  {id:"medical", w:3, re:/medical|medizin|ventilator|beatmung/i, label:"They want someone from medical devices", proof:"medical device maker",
   ack:["You want to hear it from someone in your industry.","Sie möchten es von jemandem aus Ihrer Branche hören."],
   ask:["What would you ask that person first?","Was würden Sie diese Person zuerst fragen?"],
   person:["Ask customer success for a medical device customer who would take a reference call."]},
  {id:"quotetool", w:4, re:/quot(e|ing) (tool|software)|calcuquote|quotecq|quotewin|bom connector|angebotssoftware|kalkulationssoftware/i, label:"They already have quoting software",
   ack:["Then the only fair test is one of your own BOMs in both tools.","Dann ist der einzige faire Test eine Ihrer Stücklisten in beiden Tools."],
   ask:["What does your team still do outside the tool today?","Was macht Ihr Team heute noch außerhalb des Tools?"],
   person:["If a competitor is named, use the battlecard. Say nothing about them that is not on it."]},
  {id:"excel", w:3, re:/excel|spreadsheet|by hand|manual|von hand|manuell|works fine|funktioniert/i, label:"Their current way works well enough",
   ack:["If it works, keep it. Let's find out where it doesn't.","Wenn es funktioniert, behalten Sie es. Schauen wir, wo es das nicht tut."],
   ask:["How many requests did you not answer in time last month?","Wie viele Anfragen haben Sie letzten Monat nicht rechtzeitig beantwortet?"],
   person:["Ask for their real numbers before you talk about savings."]},
  {id:"speed", w:2, re:/fast enough|quote.*(time|days|weeks)|schnell genug|angebot.*(tage|wochen)/i, label:"Quote speed",
   ack:["If you're fast enough today, you don't need us for speed. Let's check that first.","Wenn Sie heute schnell genug sind, brauchen Sie uns nicht für mehr Tempo. Prüfen wir das zuerst."],
   ask:["How long does a complex quote take you today, from request to sent?","Wie lange dauert bei Ihnen heute ein komplexes Angebot, von der Anfrage bis zum Versand?"],
   person:["Ask for their real numbers before you talk about savings."]},
  {id:"erp", w:3, re:/\bSAP\b|\bERP\b|navision|proalpha/i, label:"Their ERP system is enough for them",
   ack:["Then keep it. The question is what your team still exports from it and finishes by hand.","Dann behalten Sie es. Die Frage ist, was Ihr Team daraus exportiert und von Hand fertig macht."],
   ask:["Which list did your team last export to Excel, and what for?","Welche Liste hat Ihr Team zuletzt nach Excel exportiert, und wofür?"],
   person:["Ask a solutions engineer how their system connects before you promise a connection."]},
  {id:"goodprice", w:4, re:/(best|good|great|lowest|better) (prices?|conditions|terms)|prices? (is|are) (already )?(good|fine|low)\b|(beste|gute|bessere|günstige)[nrs]? (preise?|konditionen)/i, label:"They already get good prices",
   ack:["You may well have the best price. A comparison would show it.","Vielleicht haben Sie schon den besten Preis. Ein Vergleich würde es zeigen."],
   ask:["Which parts did you last compare with the market, and when?","Welche Teile haben Sie zuletzt mit dem Markt verglichen, und wann?"],
   person:["Say \"found\", never \"saved\". A fair comparison needs their real volumes."]},
  {id:"risk", w:4, re:/shortage|allocation|allokation|out of stock|can.t get (the |our |any )?(parts|chips|components)|still deliver|not secured|nicht (mehr )?gesichert|engp[aä]ss|knapp|lieferbar|lieferfähig/i, label:"They worry about missing parts",
   ack:["Then let's take one product and see which parts are at risk.","Dann nehmen wir ein Produkt und schauen, welche Teile gefährdet sind."],
   ask:["Which product would hurt you most if one part did not arrive?","Bei welchem Produkt wäre es am schlimmsten, wenn ein Teil nicht kommt?"],
   person:["Offer the Crisis Desk: one product, one parts list, and an answer for their customer the same day.","Never promise that a part is available, now or later."]},
  {id:"inhouse", w:4, re:/(build|built|building|develop\w*|wrote) .{0,20}(in.house|ourselves)|\bown (tool|software)\b|in.house (tool|software|solution|system)|eigene[sn]? (tool|software|lösung)|selbst (gebaut|entwickelt|programmiert)|(software|tools?).{0,15}selbst\b/i, label:"They built their own tool",
   ack:["Then you know better than most what it has to do. The question is who keeps it running.","Dann wissen Sie besser als die meisten, was es können muss. Die Frage ist, wer es am Laufen hält."],
   ask:["What is on the list for your own tool that nobody gets to?","Was steht für Ihr eigenes Tool auf der Liste, wozu niemand kommt?"],
   person:["Don't talk down their tool. The person who built it may be on the call."]},
  {id:"toosmall", w:4, re:/too small|overkill|small (company|team|shop|business)|only .{0,15}(few|two|three|four|five|handful).{0,10}(quotes|requests)|zu klein|kleine[rs]? (firma|betrieb|team|unternehmen)|nur .{0,12}(wenige|paar) (angebote|anfragen)/i, label:"They think they are too small",
   ack:["That may be true. Let's look at what one quote costs you today before we talk about software.","Das kann sein. Schauen wir erst, was ein Angebot Sie heute kostet, bevor wir über Software reden."],
   ask:["Who in your team works on quotes, and what stays undone while they do?","Wer kümmert sich bei Ihnen um Angebote, und was bleibt dafür liegen?"],
   person:["Be honest if the numbers don't add up. A company that is too small will leave after a year."]},
  {id:"join", w:4, re:/(suppliers?|vendors?|lieferanten)\b.{0,40}(portal|never (use|answer|respond|reply|join)|won.t (use|answer|respond|reply|join)|antworten nie|machen (da )?nicht mit|mitmachen)|portal\w*.{0,30}(suppliers|lieferanten)/i, label:"Their suppliers won't join in",
   ack:["That's a fair worry. A process only works if your suppliers use it.","Die Sorge ist berechtigt. Ein Ablauf funktioniert nur, wenn Ihre Lieferanten mitmachen."],
   ask:["Which three suppliers would you test it with first?","Mit welchen drei Lieferanten würden Sie es zuerst testen?"],
   person:["Ask customer success how suppliers without a login send their answers. Don't guess."]},
  {id:"jobs", w:8, stop:true, re:/\b(our|my|their|people.s) jobs?\b|(lose|losing|cut|cutting) (the )?jobs|job (cuts|loss\w*)|layoffs?|replace (us|me|people|our (people|staff|estimators|buyers))\b|arbeitspl[aä]tz|stellenabbau|(ersetz\w*).{0,25}(mitarbeit|leute|kolleg)/i, label:"They worry about jobs",
   person:["Don't promise anything about jobs. That is the buyer's decision, not ours.","Ask customer success for a customer who would talk about it openly."]},
  {id:"trust", w:3, re:/\bAI\b|\bKI\b|trust|vertrau|(how|not|isn.t|aren.t) accurate|inaccura|accuracy|(wie|nicht) genau|ungenau|mistake|fehler|invent(s|ed)|hallucinat|erfunden|erfindet/i, label:"They don't trust the results yet",
   ack:["You shouldn't trust it blindly. You should see what it wasn't sure about.","Blind vertrauen sollten Sie nicht. Sie sollten sehen, wo es sich nicht sicher war."],
   ask:["Can we run a BOM you know well and check the result together?","Können wir eine Stückliste durchlaufen lassen, die Sie gut kennen, und das Ergebnis gemeinsam prüfen?"],
   person:["Security and data questions go to the security team, not into a sales email."]}
 ],
 // Things buyers ask us to prove, and whether any public case study does.
 proofs: {
  "medical device maker": {ok:false, en:"a medical device maker", de:"ein Medizingerätehersteller"},
  "audit": {ok:false, en:"a passed audit", de:"ein bestandenes Audit"},
  "booked savings": {ok:false, en:"savings confirmed by a finance team", de:"von der Finanzabteilung bestätigte Einsparungen"},
  "payback": {ok:true, en:"money back within a year", de:"das Geld innerhalb eines Jahres zurück"}
 },
 roles: [
  {re:/quality|qualität|compliance|regulatory/i, tag:"audit", label:"Quality"},
  {re:/purchas|procure|buyer|sourcing|einkauf|beschaffung/i, tag:"latecost", label:"Purchasing"},
  {re:/operation|plant|production|betrieb|produktion|fertigung|coo/i, tag:"slow", label:"Operations"},
  {re:/engineer|develop|r&d|entwickl|cto/i, tag:"latecost", label:"Engineering"},
  {re:/sales|quot|estimat|vertrieb|kalkulation/i, tag:"speed", label:"Sales and quoting"},
  {re:/ceo|managing|owner|geschäftsführ|founder|cfo|financ|finanz/i, tag:"roi", label:"Management and finance"}
 ],
 deals: {
  A:{industry:"ems", region:"US", contact:"VP of operations", objection:"My two estimators know every part by heart. New software would slow us down for half a year.", about:"EMS provider in Ohio, 220 people, many small series"},
  B:{industry:"sensors", region:"DACH", contact:"Head of strategic purchasing", objection:"We already have a risk tool. Our problem is cost, and we only see it when development is finished.", about:"Maker of industrial sensors in southern Germany, 900 people"},
  C:{industry:"medical", region:"EU", contact:"Director of quality and purchasing", objection:"Show me a medical device maker that passed its audit with your software and got its money back within a year.", about:"Maker of ventilators in France, 400 people"}
 }
};
