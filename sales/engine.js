// Picks the story and writes the answer. It can only use sentences from data.js,
// so it cannot invent a customer, a number or a promise.
function answer(input) {
  const [, type] = DATA.industries[input.industry];
  const hits = DATA.objections.filter(o => o.re.test(input.objection)).sort((a, b) => b.w - a.w);
  // "Our auditors don't accept savings" is about money, not about audit records.
  hits.filter(h => h.instead).forEach(h => { const i = hits.findIndex(x => x.id === h.instead); if (i >= 0) hits.splice(i, 1); });
  const role = DATA.roles.find(r => r.re.test(input.contact)) || null;
  const lead = hits[0] || null;

  const ranked = DATA.stories.map(s => {
    const why = [];
    let score = 0;
    const tags = s.facts.flatMap(f => f.tags);
    // A plain "give me a reference" is answered by industry, not by topic.
    const near = type === "EMS" ? s.type === "EMS" : s.type === "OEM" && s.ind.includes(input.industry);
    if (near && hits.some(h => h.id === "reference")) { score += 2; why.push("they asked for a reference"); }
    hits.forEach(h => { if (tags.includes(h.id)) { score += h.w; why.push(h.label.toLowerCase()); } });
    const onTopic = score > 0;
    if (role && tags.includes(role.tag)) score += 1;
    if (s.type === type) { score += 2; why.push("same kind of company"); } else score -= 2;
    if (type === "OEM" && s.ind.includes(input.industry)) { score += 2; why.push("close industry"); }
    if (s.region === input.region) { score += 1; why.push("same region"); }
    return { s, score, why, onTopic };
  }).sort((a, b) => (b.onTopic - a.onTopic) || b.score - a.score);

  const pickFact = s => {
    const val = f => Math.max(0, ...hits.filter(h => f.tags.includes(h.id)).map(h => h.w));
    return [...s.facts].sort((a, b) => val(b) - val(a))[0];
  };
  const use = r => ({ name: r.s.name, url: CS + r.s.id, why: r.why, ...pickFact(r.s) });

  // A missing proof counts when they ask for one, or when the objection is itself a doubt about proof ("always").
  const asks = /show me|prove|proof|reference|zeigen|beweis|nachweis|referenz/i.test(input.objection);
  const demands = Object.keys(DATA.proofs).filter(k => hits.some(h => h.proof === k && (asks || h.always))).map(k => DATA.proofs[k]);
  const missing = demands.filter(d => !d.ok);

  // Nothing we recognise: no invented answer.
  if (!lead || lead.stop || !ranked[0].onTopic) {
    return { status: "stop", role, hits, story: null, backup: null, missing,
      headline: lead && lead.stop ? "Not a question for a sales script. Bring in the right person." : "No public story answers this. Talk to a person before you reply.",
      person: lead && lead.stop ? lead.person : ["Copy the request below into Claude Code. It reads the public case studies again and answers only with a source.","If it finds nothing either, ask product marketing or customer success."],
      call: [["That's a fair question, and I don't want to guess.", null], ["I'll check it with the right person here.", null], ["What would a good answer let you do next?", null]],
      reply: [["I don't have a published example for that. I'll come back to you with a checked answer.", null]],
      // security and jobs always go to a person, so there is nothing to copy for them
      ask: lead && lead.stop ? null : `/deal Industry: ${DATA.industries[input.industry][0]}. Region: ${input.region || "not known"}. Contact: ${input.contact || "not known"}. They said: "${input.objection}"`,
      mail: null };
  }

  const story = use(ranked[0]);
  // The second story should cover something the first one doesn't.
  const covered = ranked[0].s.facts.flatMap(f => f.tags);
  const second = ranked.slice(1).filter(r => r.onTopic);
  const fresh = second.filter(r => hits.some(h => !covered.includes(h.id) && r.s.facts.some(f => f.tags.includes(h.id))));
  const backup = (fresh[0] || second[0]) ? use(fresh[0] || second[0]) : null;

  const list = (l, w) => l.map(d => d[w]).join(w === "en" ? " and " : " und ");
  let ack = lead.ack;
  if (lead.ackAlone && !hits.some(h => h.id === "risktool")) ack = lead.ackAlone;
  let ask = lead.ask;
  if (missing.length) {
    ack = [`I can't show you a published story with ${list(missing, "en")}, and I won't pretend otherwise.`,
           `Eine veröffentlichte Geschichte über ${list(missing, "de").replace(/ein Med/, "einen Med")} kann ich Ihnen nicht zeigen, und das sage ich lieber offen.`];
    ask = ["What would you need to hear from someone in your position to take the next step?", "Was müssten Sie von jemandem in Ihrer Position hören, um den nächsten Schritt zu gehen?"];
  }
  const person = [...new Set([
    ...(missing.length ? ["Stop before you send anything. Ask customer success for a reference customer first, and don't offer the call until you have one."] : []),
    ...hits.flatMap(h => h.person)])].slice(0, 4);

  const mail = i => {
    const de = i === 1, L = de ? "de" : "en";
    const facts = [story, backup].filter(Boolean);
    return {
      subject: de ? "Zu Ihrer Frage aus unserem Gespräch" : "Your question from our call",
      lines: [[de ? "Guten Tag [Name]," : "Hi [name],", null], [ack[i], null], ...facts.map(f => [f[L], f]), [ask[i], null],
              [de ? "Viele Grüße\n[Ihr Name]" : "Best regards,\n[your name]", null]]
    };
  };
  return { status: missing.length ? "person" : "ready", role, hits, story, backup, missing, person,
    headline: missing.length ? "Partly proven. A person has to step in before you reply." : "Ready for the call. Read the notes first.",
    call: [[ack[0], null], [story.en, story], [ask[0], null]],
    reply: backup ? [[backup.en, backup]] : [],
    mail: { en: mail(0), de: mail(1) } };
}
if (typeof module !== "undefined") module.exports = { answer };
