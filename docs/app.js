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
		const r = Links.cleanText($('in').value), any = r.links.length > 0;
		// On a computer the Cleaned box stays put, greyed out until there's a link; on a phone it shows when needed
		$('result').hidden = !any && !wide.matches;
		$('out').value = any ? r.text : '';
		$('copy').disabled = !any;
		const single = r.links.length === 1 && r.text === r.links[0];
		$('open').hidden = any && !single;
		$('open').setAttribute('aria-disabled', String(!single));
		if (single) $('open').href = r.text; else $('open').removeAttribute('href');

		const notes = [];
		if (r.skipped.length) notes.push('Skipped the detour through ' + unique(r.skipped).join(' and ') + '.');
		if (r.removed.length) notes.push('Removed ' + unique(r.removed).join(', ') + '.');
		if (any && !notes.length && !r.short) notes.push('Already clean.');
		if (r.short) notes.push('This is a short link, so the real address is hidden. Open it, then clean the link you land on.');
		if (!any && $('in').value.trim()) notes.push('No links in there.');
		$('status').textContent = notes.join(' ');
	}

	const wide = matchMedia('(min-width: 960px)');
	wide.addEventListener('change', update);
	$('in').addEventListener('input', update);
	$('clear').addEventListener('click', () => { $('in').value = ''; update(); $('in').focus(); });
	$('paste').addEventListener('click', async () => {
		try {
			$('in').value = await navigator.clipboard.readText();
			update();
		} catch (e) {
			$('status').textContent = "Couldn't read the clipboard. Paste into the box instead.";
		}
	});
	$('copy').addEventListener('click', async () => {
		try {
			await navigator.clipboard.writeText($('out').value);
			$('copy').textContent = 'Copied';
		} catch (e) {
			$('out').select();
			$('copy').textContent = 'Select and copy';
		}
		setTimeout(() => { $('copy').textContent = 'Copy'; }, 1500);
	});
	update();
})();
