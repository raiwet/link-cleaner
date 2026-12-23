(function () {
	// ── ?plain#LINK: just the cleaned link, for Shortcuts ──
	// The link goes after the #, a part browsers never send to the website.
	if (new URLSearchParams(location.search).has('plain')) {
		let given = location.hash.slice(1);
		try { given = decodeURIComponent(given); } catch (e) {}
		const only = document.createElement('span');
		only.style.whiteSpace = 'pre-wrap';
		only.textContent = Links.cleanText(given).text;
		document.body.replaceChildren(only);
		return;
	}

	document.body.append(document.getElementById('page').content.cloneNode(true));
	const $ = id => document.getElementById(id);
	const unique = list => [...new Set(list)];

	function update() {
		const cleaned = Links.cleanText($('original').value), hasLinks = cleaned.links.length > 0;
		// On a computer the Cleaned box stays put, greyed out until there's a link; on a phone it shows when needed
		$('result').hidden = !hasLinks && !wide.matches;
		$('cleaned').value = hasLinks ? cleaned.text : '';
		$('copy').disabled = !hasLinks;
		const single = cleaned.links.length === 1 && cleaned.text === cleaned.links[0];
		$('open-link').hidden = hasLinks && !single;
		$('open-link').setAttribute('aria-disabled', String(!single));
		if (single) $('open-link').href = cleaned.text; else $('open-link').removeAttribute('href');

		const notes = [];
		if (cleaned.skipped.length) notes.push('Skipped the detour through ' + unique(cleaned.skipped).join(' and ') + '.');
		if (cleaned.removed.length) notes.push('Removed ' + unique(cleaned.removed).join(', ') + '.');
		if (hasLinks && !notes.length && !cleaned.short) notes.push('Already clean.');
		if (cleaned.short) notes.push('This is a short link, so the real address is hidden. Open it, then clean the link you land on.');
		if (!hasLinks && $('original').value.trim()) notes.push('No links in there.');
		$('status').textContent = notes.join(' ');
	}

	const wide = matchMedia('(min-width: 960px)');
	wide.addEventListener('change', update);
	$('original').addEventListener('input', update);
	$('clear').addEventListener('click', () => { $('original').value = ''; update(); $('original').focus(); });
	$('paste').addEventListener('click', async () => {
		try {
			$('original').value = await navigator.clipboard.readText();
			update();
		} catch (e) {
			$('status').textContent = "Couldn't read the clipboard. Paste into the box instead.";
		}
	});
	$('copy').addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText($('cleaned').value);
			$('copy').textContent = 'Copied';
		} catch (e) {
			$('cleaned').select();
			$('copy').textContent = 'Select and copy';
		}
		setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500);
	});
	update();
})();
