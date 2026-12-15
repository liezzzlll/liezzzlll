---
layout: base
title: Subscribe
description: Get a little note from Liezzzlll when there’s a new essay, poem, song, or sidequest.
permalink: /subscribe/
signup_url: "https://script.google.com/macros/s/AKfycbx6hgNiEI1_z4I3mKkYLy-Jpz8H0rHeqCZoe7VE9CknV7efxyx2D4QQgZGo-PyDdFs50w/exec"
css:
  - /assets/css/letters.css
js:
  - /assets/js/letters.js
---

<main class="letters">
  <div class="letterhead">
    <p class="postmark">Life of Liezzzlll &nbsp; ✦ &nbsp; Est. 2024</p>
    <h1>Letters from <span>Liezzzlll</span></h1>
    <div class="stamp" aria-hidden="true">
      <img alt="" src="{{ '/assets/img/icon.png' | relative_url }}">
      <span>bbzl &nbsp; ♡ &nbsp; post</span>
      <svg viewBox="0 0 112 58" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="29" cy="29" r="27"/><circle cx="29" cy="29" r="21"/>
        <path d="M17 21h24v16H17ZM17 21l12 10 12-10M38 15q12-6 35 0t38 0M38 22q12-6 35 0t38 0M38 29q12-6 35 0t38 0M38 36q12-6 35 0t38 0"/>
      </svg>
    </div>
  </div>
  <p class="letter-intro"><em>Hi friends!</em> Sometimes a movie sends me down a philosophical rabbit hole. Sometimes I make a song. Sometimes I have an existential crisis on a random Tuesday afternoon and write about it lol.</p>
  <p class="letter-intro">If you’d like a little note when I share something new, tell me what you’d love to hear about. ♡</p>
  <form id="letters-form" data-endpoint="{{ page.signup_url | escape }}" method="post" hidden>
    <div class="letter-fields">
      <label>What should I call you?<input name="first" required maxlength="60" autocomplete="given-name" placeholder="First name" pattern=".*\S.*"></label>
      <label>Where should I send my letters?<input name="email" type="email" autocomplete="email" required maxlength="254" placeholder="Email address"></label>
    </div>
    <div class="letters-trap" aria-hidden="true"><label>Leave blank<input name="website" autocomplete="off" tabindex="-1"></label></div>
    <fieldset>
      <legend>What would you like to hear about?</legend>
      <div class="letter-options">
        <label><input type="checkbox" id="letter-all" checked>Everythingggg!!!</label>
        <label><input type="checkbox" name="topic" value="Essays" checked>Personal essays &amp; ramblings</label>
        <label><input type="checkbox" name="topic" value="Movies" checked>Movie reflections</label>
        <label><input type="checkbox" name="topic" value="Poetry" checked>Poetry</label>
        <label><input type="checkbox" name="topic" value="Art" checked>Drawings &amp; paintings</label>
        <label><input type="checkbox" name="topic" value="Music" checked>Music, mixes &amp; performances</label>
        <label><input type="checkbox" name="topic" value="Travel" checked>Travels &amp; sidequests</label>
      </div>
    </fieldset>
    <button type="submit">Send me little letters ♡</button>
    <p class="fineprint" id="letter-note">By signing up, you agree to receive email updates from me about the topics you picked.</p>
  </form>
  <p id="letter-result" role="status" aria-live="polite"></p>
  <p class="letter-fallback" id="letter-fallback"><a href="https://docs.google.com/forms/d/e/1FAIpQLSdBQv-8Vh70V-iyv-fUK64z67nyQzvuy8NLZNEprncoUJWFMA/viewform">Sign up with Google Forms ↗</a></p>
</main>
