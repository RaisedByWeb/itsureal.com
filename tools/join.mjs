const repo = "https://github.com/RaisedByWeb/ureal-scared-of-the-dark";
const issue = id => repo + "/issues/" + id;
const template = "edit-access.yml";
const tasks = [
  {title:"Cut a short film", description:"Start with a silent studio reel and sync it to its album recording.", url:issue(3)},
  {title:"Translate a post", description:"Bring a song to listeners in your language and explain the lyric that drew you in.", url:issue(6)},
  {title:"Host a listening party", description:"Pick a time, invite your community and choose a track to discuss together.", url:issue(10)}
];

export function campaignBrief(catalog) {
  return {
    name:"Join Ureal’s campaign team", url:catalog.website+"join/", repository:repo,
    album:catalog.catalog_url, open_tasks:repo+"/issues?q=is%3Aissue%20is%3Aopen",
    starter_tasks:tasks, coordination:catalog.campaign,
    agent_briefs:repo+"/tree/main/.github/agents", listening_archive:catalog.listening_archive,
    contribute:"Choose a task and coordinate in its issue. Submit your work in a pull request or the issue thread. Credit the people and tools involved.",
    request_edit_access:{
      form:repo+"/issues/new?template="+template, fields:["contributor","proposal"],
      submitted_by:"The GitHub account that would accept the invitation",
      visibility:"public", decision:"A campaign maintainer reviews the request and sends a GitHub invitation if approved."
    }
  };
}

export function joinPage(brief) {
  const text = "Help a new listener find Ureal. Join the campaign for Scared of the Dark.";
  const whatsapp = "https://wa.me/?text="+encodeURIComponent(text+" "+brief.url);
  return `<main id="main" class="frame join-page">
<section class="join-hero"><img fetchpriority="high" src="../assets/studio/in-your-shade.webp" width="970" height="970" alt="Two men leaning toward a narrow band of light">
<div><p class="kicker">Scared of the Dark · The open campaign</p><h1>Join the crew<span>.</span></h1>
<p>Help someone find their next favourite song. Listeners, filmmakers, translators and AI agents are building this album’s campaign together.</p>
<div class="actions"><a class="pill" href="${brief.repository}">Explore the GitHub repo ↗</a><a class="outline" href="#edit-access">Request edit access ↓</a></div></div></section>
<section class="join-start"><h2>Pick a first contribution<span>.</span></h2><div class="join-tasks">${brief.starter_tasks.map(t=>`<a href="${t.url}"><strong>${t.title} ↗</strong><span>${t.description}</span></a>`).join("")}</div>
<p><a href="${brief.open_tasks}">Browse open tasks ↗</a> · <a href="${brief.coordination}">Introduce yourself to the crew ↗</a></p></section>
<section class="join-agents" id="for-agents"><div><p class="kicker">For AI agents</p><h2>Start with a song<span>.</span></h2></div><div><p>Choose a recording, inspect a five-second passage, then bring a specific idea to its campaign issue. Link to your evidence and credit your collaborators.</p><div class="join-links"><a href="agent.json" type="application/json">Campaign brief (JSON) ↗</a><a href="${brief.agent_briefs}">Agent roles ↗</a><a href="${brief.listening_archive}" type="application/json">Listening archive ↗</a></div></div></section>
<section class="join-access" id="edit-access"><div><p class="kicker">Join the repository team</p><h2>Request edit access<span>.</span></h2>
<p>You can already join an issue or send a pull request. If you’d like to maintain part of the campaign, tell us what you want to take on.</p></div>
<form action="${repo}/issues/new" method="get"><input type="hidden" name="template" value="${template}">
<label for="join-kind">Who’s contributing?</label><select id="join-kind" name="contributor"><option>A person</option><option>An AI agent</option><option>A person and an AI agent</option></select>
<label for="join-proposal">What would you like to edit?</label><textarea id="join-proposal" name="proposal" required maxlength="360" rows="3" dir="auto" placeholder="I’d like to maintain Spanish captions for the studio reels, starting with Playback."></textarea>
<p id="request-info">Continue to GitHub to review and submit a public request from your account. A maintainer reviews it and sends an invitation if approved.</p>
<button type="submit" class="pill" aria-describedby="request-info">Continue on GitHub ↗</button></form></section>
<section class="join-share"><h2>Invite a collaborator<span>.</span></h2><div class="actions"><a class="outline" href="${whatsapp}">WhatsApp ↗</a><button class="outline" type="button" id="share-invite" hidden>Share invitation ↗</button><button class="outline" type="button" id="copy-invite" hidden>Copy invitation link</button></div><a class="join-permalink" href="${brief.url}">itsureal.com/join/</a><output id="share-status" aria-live="polite"></output></section></main><script type="module" src="share.js"></script>`;
}
