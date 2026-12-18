const bookingApi = "https://ureal-listening-board.vercel.app/api/bookings";
const instagram = "https://www.instagram.com/urealmusichq/";
export const liveMedia = {
  video:"media/undertow-live-concept.mp4", poster:"media/room-wide.webp", mobilePoster:"media/room-mobile.webp",
  caption:"Undertow Live · Show concept visualization.", description:"Ureal’s red and cobalt profile fills the club screen. The DJ reaches out from the mixer and the crowd raises its hands into a white beam."
};

function bookingForm() {
  return `<section class="live-enquiry" id="enquire"><div class="frame booking-grid">
    <header><p class="live-eyebrow">Venue enquiries</p><h2>Bring it to<br><em>your floor.</em></h2>
    <p>Tell us about your night. Ureal’s team will use your email to discuss availability, the fee and a technical rehearsal.</p>
    <a href="${instagram}">Message @urealmusichq privately ↗</a></header>
    <div><div id="received" tabindex="-1" role="status"><h3>Enquiry received.</h3><p>Your details are with Ureal’s booking team. Dates are agreed directly with the venue.</p></div>
    <form class="booking-form" method="post" action="${bookingApi}">
      <label>Venue or club night<input name="venue" required maxlength="120" autocomplete="organization"></label>
      <label>City &amp; country<input name="city" required maxlength="100"></label>
      <label>Preferred date or month<input name="when" required maxlength="100" placeholder="A date, a month or “flexible”"></label>
      <label>Your name<input name="name" required maxlength="100" autocomplete="name"></label>
      <label class="wide">Reply email<input type="email" name="email" required maxlength="254" autocomplete="email"></label>
      <label class="wide">Anything about your room? <small>(optional)</small><textarea name="notes" maxlength="1000" rows="3" placeholder="Your resident DJ, screen or idea for the night"></textarea></label>
      <div hidden aria-hidden="true"><label>Website<input name="website" autocomplete="off" tabindex="-1"></label></div>
      <div class="form-end wide"><button type="submit" class="live-button">Send private enquiry <span aria-hidden="true">↗</span></button><small>Only Ureal’s booking team can read your enquiry.</small></div>
      <output class="wide" role="status"></output>
    </form></div>
  </div></section>`;
}

export function livePage() {
  return `<main id="main" class="live-page">
    <section class="live-cover"><div class="frame live-cover-grid">
    <div><p class="live-eyebrow">Ureal × your resident DJ</p>
    <h1>Undertow <em>Live.</em></h1></div>
    <div><p class="live-deck">A remote guest set for queer dance floors.</p>
    <p class="live-lead">Ureal appears live on your club screen. Your DJ plays the music. Halfway through, the room chooses where the set goes.</p>
    <div class="live-actions"><a class="live-button" href="#enquire">Enquire about a date <span aria-hidden="true">↗</span></a><a data-watch data-jump href="${liveMedia.video}">Watch the film ↓</a><a href="rider/">Technical rider</a></div></div>
    <figure><div class="live-screen" id="venue-film"><a class="film-poster" data-watch href="${liveMedia.video}" aria-label="Play the Undertow Live concept film"><picture><source media="(max-width: 740px)" srcset="${liveMedia.mobilePoster}"><img width="1440" height="810" fetchpriority="high" src="${liveMedia.poster}" alt="${liveMedia.description}"></picture></a><video tabindex="0" hidden controls playsinline preload="none" aria-label="Undertow Live, one-minute concept film"><track kind="captions" src="concept.vtt" srclang="en" label="English scene captions"></video></div>
    <figcaption><span>${liveMedia.caption}</span><a class="film-link" data-watch href="${liveMedia.video}">▶ Play the 60-second concept film</a></figcaption></figure></div></section>
    <section class="live-format"><div class="frame"><p class="live-eyebrow">The 12-minute pilot</p><h2>Stay out <em>or take the first train?</em></h2>
    <div class="live-scenes"><article><h3>The entrance</h3><p>Your DJ brings in <a href="../r/imaginary-lover/">Imaginary Lover</a>. A wrist is stamped on screen. Ureal greets the DJ by name.</p></article>
    <article><h3>The choice</h3><p>Ureal asks the room to choose by a show of hands. The DJ signals the answer. Ureal changes the scene live.</p></article>
    <article><h3>The handover</h3><p>Stay out for <a href="../r/crazy-for-you/">Crazy for You</a>, or take <a href="../r/same-ol-strangers/">Same Ol’ Strangers</a> into the dawn. Your DJ carries the beat straight into the next record.</p></article></div></div></section>
    <section class="frame live-setup"><div><p class="live-eyebrow">In the booth</p><h2>What the room needs.</h2></div>
    <div><p>A screen visible from the floor, a wired internet connection, a resident DJ and someone to route the picture and Ureal’s voice. The records play locally throughout. We work out both endings and rehearse the handover together.</p><a href="rider/">Open the rider &amp; rehearsal cues ↗</a> · <a href="rider/undertow-live-rider.pdf" download>Download PDF</a></div></section>
    ${bookingForm()}</main><script type="module" src="booking.js"></script>`;
}

export function liveRider() {
  const cues = [
    ["00:00–02:00","Open the room","DJ mixes into Imaginary Lover. Screen operator takes the live feed. Ureal greets the resident DJ."],
    ["02:00–05:00","Build","DJ extends the agreed loop while the remote performer brings the room into the scene."],
    ["05:00–06:00","Ask the room","Ureal asks “Do we stay out, or take the first train?” The DJ reads the hands and sends STAY or TRAIN on the private cue channel."],
    ["06:00–10:00","Take the chosen ending","STAY brings in Crazy for You. TRAIN brings in Same Ol’ Strangers over the local beat. Ureal takes the matching visual cue."],
    ["10:00–12:00","Return the floor","Ureal names the host DJ and signs off. DJ blends into their next record. Operator clears the live feed."]
  ];
  return `<main id="main" class="live-rider frame"><a href="../">← Undertow Live</a>
    <p class="live-eyebrow">Ureal · venue advance</p><h1>Technical <em>rider.</em></h1><p class="live-lead">A 12-minute remote appearance inside the resident DJ’s set. Use this sheet for the pilot soundcheck.</p>
    <h2>People &amp; equipment</h2><dl>
    <dt>Venue</dt><dd>A dance-floor screen or projector, playback computer with a wired connection, a spare mixer input for the remote voice, and locally stored music. The DJ and a designated screen operator agree who calls each cue.</dd>
    <dt>Ureal</dt><dd>A remote performer operates Ureal live. Before the show, the team and the DJ agree on both musical edits, screen format, show time with time zone, and the private call link.</dd>
    <dt>Return signal</dt><dd>The resident DJ sends the crowd choice and receives an acknowledgement in a private text or talkback channel. A camera on the audience is optional. Keep the return audio out of the venue mix.</dd></dl>
    <section class="signal-check" id="soundcheck"><h2>Studio-to-screen soundcheck</h2><p>Use the studio link to select Ureal’s virtual camera or share the prepared stage window. Send the matching viewing link to the venue operator and route its picture to the screen and its voice to a spare mixer channel. The DJ plays the records locally.</p>
    <button type="button" data-connect class="live-button" hidden>Create a pair of rehearsal links</button><div data-feed-links hidden><p><a data-studio target="_blank" rel="noreferrer">Open studio sender ↗</a> · <a data-venue target="_blank" rel="noreferrer">Open venue screen ↗</a></p><label>Viewing link for the venue<input readonly data-view-url aria-label="Viewing link for the venue"></label><small>Anyone with the viewing link can watch the active feed. Keep the studio link with the performer.</small></div>
    <p class="service-note">The rehearsal feed uses <a href="https://vdo.ninja/">VDO.Ninja</a>. Stage links are created on this device.</p></section>
    <h2>Rehearse together</h2><p>Check image framing and mix Ureal’s voice against club playback at show level. Run both endings. Briefly disconnect the remote feed and practise the recovery: the operator cuts to a local still, the DJ keeps playing, and the team agrees in talkback when to bring Ureal back.</p>
    <h2>Running order</h2><ol class="rider-cues">${cues.map(([time,title,text])=>`<li><time>${time}</time><div><h3>${title}</h3><p>${text}</p></div></li>`).join("")}</ol>
    <p class="rider-credit">Ureal · Undertow Live · <a href="https://itsureal.com/live/">itsureal.com/live</a></p><div class="live-actions"><a class="live-button" href="../#enquire">Ask about your venue ↗</a><a href="undertow-live-rider.pdf" download>Download the one-page PDF</a><a href="../media/screen-art.jpg" download>Download screen artwork</a><a href="../media/show-concept.jpg" download>Download booking still</a><button class="print-rider" type="button" hidden>Print</button></div></main><script type="module" src="../rider.js"></script>`;
}
