---
layout: page
title: Music
permalink: /music/
js:
  - /assets/js/music-wrapped.js
css:
  - /assets/css/music.css
---

<div class="music-intro">
<p>My high school best friend and I used to make EDM covers of songs using bootlegged Auto-Tune and music production software. We've both always loved music, and we still do.</p>
<p>I go to a lot of concerts, mostly dubstep and other EDM shows. I also love camping music festivals! My life pretty much revolves around music and vibing, so it's only fitting that I learned how to DJ and worked up the courage to release my own music. Even now, I'm overly critical of my tracks, and I know I still have a lot to learn. I just want to share my art, so here it is!</p>
<p>For those of you who aren't familiar with the terminology, here's what I mean by each one:</p>
<ul>
<li><a href="#original">Original</a> means I produced it!</li>
<li><a href="#sets">Sets</a> are recordings of me DJing songs I didn't make.</li>
<li><a href="#mashups-edits">Mashups/Edits</a> are songs I've combined or tweaked.</li>
</ul>
<p><em>(I was gonna call all of that remixing, but the EDM community is <strong>very</strong> particular about what counts as a remix vs. a mashup vs. an edit. Apparently, for an official remix, the artist or label gives you the go-ahead and often sends you the stems, aka the separate parts of the track, to play around with.)</em></p>
<p>And if you scroll all the way down, you'll find <a href="#my-year-in-music">my 2026 music portfolio</a> — some gigs I DJ'd, some concerts, some festivals, and the articles I wrote for The Daily Frequency!</p>
</div>

<div class="bbzl">
{% for group in site.data.music %}
<section id="{{ group.name | slugify }}">
{% unless forloop.first %}<h2>{{ group.name }}</h2>{% endunless %}
{% for track in group.tracks %}
{% assign url = "https://soundcloud.com/liezzzlll/" | append: track[1] %}
{% capture sleeve %}<span class="sleeve"><img src="https://i1.sndcdn.com/artworks-{{ track[2] }}" alt=""></span>{% endcapture %}
{% if group.name == "Original" %}
<div class="feature">
{{ sleeve }}
<div>
<small>BBZL &nbsp; ✦ &nbsp; Original</small>
<h2>{{ track[0] | escape }}</h2>
{% else %}
<div class="row-track">
<button type="button" class="select-track" aria-controls="{{ track[1] }}" aria-expanded="false">{{ sleeve }}<span>{{ track[0] | escape }}</span></button>
{% endif %}
<div class="player" id="{{ track[1] }}">
<a href="{{ url }}" target="_blank" rel="noopener">Listen on SoundCloud ↗</a>
</div>
{% if group.name == "Original" %}</div>{% endif %}
</div>
{% endfor %}
</section>
{% endfor %}
<a class="profile" href="https://soundcloud.com/liezzzlll/tracks" target="_blank" rel="noopener">More from BBZL on SoundCloud ↗</a>
</div>

<section id="my-year-in-music" class="music-year" data-root="{{ '/' | relative_url }}">
{% include wrapped-photos.html %}
<header><small>2026 &nbsp; ✦ &nbsp; bbzl wrapped</small><h2>My year in music</h2></header>
<div class="music-events" hidden>
<details open><summary>Behind the decks <span></span></summary>
<ul class="gigs"></ul>
{% include wrapped-booking.html %}
</details>
<details><summary>Concerts &amp; festivals <span></span></summary>
<ul class="shows"></ul>
</details>
</div>
<details><summary>Writing for The Daily Frequency <span></span></summary>
<ul class="writing">{% include wrapped-writing.html %}</ul>
</details>
<a class="full-year" href="{{ '/2026-bbzl-wrapped/' | relative_url }}">Explore my full 2026 Wrapped ↗</a>
</section>

<script>
(() => {
  const root = document.querySelector('.bbzl');
  function embed(panel, title) {
    const frame = document.createElement('iframe');
    frame.title = title + ' by BBZL on SoundCloud';
    frame.allow = 'encrypted-media';
    frame.src = 'https://w.soundcloud.com/player/?' + new URLSearchParams({
      url: panel.querySelector('a').href, color:'994932', auto_play:false,
      show_comments:false, show_related:false, show_artwork:false, visual:false,
      show_reposts:false, show_user:false, hide_related:true
    });
    panel.prepend(frame);
  }
  const feature = root.querySelector('.feature .player');
  const showOriginal = () => embed(feature,root.querySelector('.feature h2').textContent);
  showOriginal();
  let active;
  root.querySelectorAll('.select-track').forEach(button => {
    const panel = document.getElementById(button.getAttribute('aria-controls'));
    panel.hidden = true;
    button.addEventListener('click', () => {
      const open = panel.hidden;
      if (active) {
        active.button.setAttribute('aria-expanded','false');
        active.panel.hidden = true;
        active.panel.querySelector('iframe').remove();
        active = null;
      }
      if (open) {
        button.setAttribute('aria-expanded','true');
        panel.hidden = false;
        embed(panel, button.textContent);
        active = {button,panel};
        panel.scrollIntoView({block:'nearest',behavior:'auto'});
      }
    });
  });
})();
</script>
