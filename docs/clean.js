// ═════════════════════════════════════════════
// The cleaning. Nothing in this part touches the page.
// ═════════════════════════════════════════════
const Links = (function () {
	// ── Tracking codes ───────────────────────────
	// A name ending in * matches anything that starts that way.

	// Removed on every site. Only names that are never useful belong here.
	const EVERYWHERE = `utm_* fbclid gclid dclid gbraid wbraid gad_source gad_campaignid srsltid msclkid yclid twclid ttclid
		li_fat_id igshid igsh epik rdt_cid sccid mc_cid mc_eid _hsenc _hsmi __hstc __hssc __hsfp hsctatracking mkt_tok
		vero_id vero_conv oly_anon_id oly_enc_id _openstat wickedid _ga _gl _gac ef_id s_kwcid rb_clickid _branch_match_id
		_branch_referrer ml_subscriber ml_subscriber_hash _kx cmpid ncid sc_cid s_cid pk_campaign pk_kwd pk_source pk_medium
		mtm_* matomo_* piwik_* guccounter guce_referrer guce_referrer_sig xtor at_medium at_campaign at_custom*
		__twitter_impression ns_mchannel ns_source ns_campaign ns_linkname ns_fee`.split(/\s+/);

	// Removed on certain sites. only: limits it to some pages. path: also tidies the address itself.
	const SITES = [
		{ host: /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/, drop: 'si feature pp ab_channel embeds_referring_euri embeds_referring_origin source_ve_path' },
		{ host: /(^|\.)spotify\.com$/, drop: 'si nd dlsi sp_cid _branch* context pt pi' },
		{ host: /^(music|podcasts|apps|books|tv|itunes)\.apple\.com$/, drop: 'itsct itscg ls app at ct pt mt uo' },
		{ host: /^music\.youtube\.com$/, drop: 'si feature' },
		{ host: /(^|\.)(twitter\.com|x\.com)$/, only: /\/status\//, drop: 's t ref_src ref_url cn cxt' },
		{ host: /(^|\.)(instagram\.com|threads\.net|threads\.com)$/, drop: 'ig_rid ig_mid xmt slof' },
		{ host: /(^|\.)(facebook\.com|fb\.com|fb\.watch)$/, drop: 'mibextid __cft__* __tn__ __xts__* __eep__ rdid share_url sfnsn ref refsrc fref hc_ref hc_location eid paipv notif_id notif_t acontext extid' },
		{ host: /(^|\.)tiktok\.com$/, drop: '_r _t _d is_from_webapp is_copy_url sender_device sender_web_id web_id u_code preview_pb share_* sec_user_id sec_uid timestamp tt_from user_id ugbiz_name checksum enable_checksum refer social_sharing source' },
		{ host: /(^|\.)reddit\.com$/, drop: 'share_id rdt ref ref_source ref_campaign correlation_id post_fullname post_index $deep_link $3p $original_url' },
		{ host: /(^|\.)linkedin\.com$/, drop: 'trk trkinfo trkemail trackingid refid lipi lici midtoken midsig eid otptoken rcm original_referer originalsubdomain' },
		{ host: /(^|\.)pinterest\.[a-z.]+$/, drop: 'invite_code sender sfo' },
		{ host: /(^|\.)google\.[a-z.]+$/, only: /^\/search/, drop: 'ved ei sa usg sca_esv sca_upv sxsrf gs_lp gs_lcp gs_lcrp gs_ssp sclient oq aqs source sourceid ie oe client biw bih dpr iflsig uact rlz fbs ictx stick bvm cad pccc' },
		{ host: /(^|\.)google\.[a-z.]+$/, only: /^\/maps/, drop: 'entry g_ep g_st' },
		{ host: /(^|\.)(amazon|amzn)\.[a-z.]+$/, only: /\/(dp|gp\/product|gp\/aw\/d)\/[a-z0-9]{10}/i, dropAll: true, keep: 'th psc', path: p => '/dp/' + p.match(/\/(?:dp|gp\/product|gp\/aw\/d)\/([a-z0-9]{10})/i)[1] },
		{ host: /(^|\.)amazon\.[a-z.]+$/, drop: 'tag linkcode linkid ascsubtag creative creativeasin camp ref ref_ pd_rd_* pf_rd_* _encoding qid sr sprefix crid dib dib_tag content-id cv_ct_cx smid psc', path: p => p.replace(/\/ref=[^/]*$/, '') },
		{ host: /(^|\.)ebay\.[a-z.]+$/, only: /\/itm\//, dropAll: true, keep: 'var', path: p => p.replace(/\/itm\/(?:[^/]+\/)?(\d+).*/, '/itm/$1') },
		{ host: /(^|\.)etsy\.com$/, drop: 'click_key click_sum ref ga_* organic_search_click frs sts external rec_type pro content_source logging_key plkey sr_prefetch pf_from bes' },
		{ host: /(^|\.)aliexpress\.[a-z.]+$/, only: /\/item\//, dropAll: true, keep: '' },
		{ host: /(^|\.)walmart\.(ca|com)$/, drop: 'athbdg athcpid athpgid athcgid athznid athieid athstid athguid athena adsredirect wmlspartner sourceid affp1 affilliateid veh from classtype' },
		{ host: /(^|\.)netflix\.com$/, drop: 'trackid trkid tctx s vlang clip' },
		{ host: /(^|\.)(nytimes|theathletic)\.com$/, drop: 'smid smtyp sgrp pgtype referringsource' },
		{ host: /(^|\.)medium\.com$/, drop: 'source' },
		{ host: /(^|\.)substack\.com$/, drop: 'r publication_id post_id isfreemail triedredirect showwelcomeonshare' },
		{ host: /(^|\.)(cbc|ctvnews|globalnews)\.ca$/, drop: 'cmp __vfz ref' },
		{ host: /(^|\.)(bbc\.com|bbc\.co\.uk)$/, drop: 'at_* ocid' },
		{ host: /(^|\.)imdb\.com$/, drop: 'ref_ pf_rd_*' },
		{ host: /(^|\.)twitch\.tv$/, drop: 'tt_content tt_medium' },
	].map(s => ({ ...s, drop: (s.drop || '').split(' '), keep: s.keep === undefined ? null : s.keep.split(' ') }));

	// Links that only pass you along to another one: which code holds the real address
	const WRAPPERS = [
		[/^(www\.)?google\.[a-z.]+\/url$/, ['url', 'q']],
		[/^(l|lm)\.(facebook|messenger)\.com\/l\.php$/, ['u']],
		[/^l\.(instagram|threads)\.(com|net)\/?$/, ['u']],
		[/^(www\.)?youtube\.com\/redirect$/, ['q']],
		[/^out\.reddit\.com\//, ['url']],
		[/^(www\.)?linkedin\.com\/(redir\/redirect|safety\/go)\/?$/, ['url']],
		[/safelinks\.protection\.outlook\.com\//, ['url']],
		[/^(www\.)?duckduckgo\.com\/l\/?$/, ['uddg']],
		[/^steamcommunity\.com\/linkfilter\/?$/, ['u', 'url']],
		[/^(www\.)?slack-redir\.net\/link$/, ['url']],
		[/^(www\.)?(tiktok\.com)\/link\/v2$/, ['target']],
		[/^t\.umblr\.com\/redirect$/, ['z']],
		[/^href\.li\/?$/, null],
	];

	const SHORT = /^(bit\.ly|t\.co|tinyurl\.com|ow\.ly|buff\.ly|is\.gd|goo\.gl|maps\.app\.goo\.gl|share\.google|amzn\.to|amzn\.com|a\.co|lnkd\.in|fb\.me|redd\.it|pin\.it|spotify\.link|spoti\.fi|vm\.tiktok\.com|vt\.tiktok\.com|ebay\.us|etsy\.me|apple\.co|trib\.al|dlvr\.it|rb\.gy|cutt\.ly|t\.ly|shorturl\.at|on\.soundcloud\.com)$/;

	// ── Working on one link ──────────────────────

	const listed = (name, list) => list.some(x => x && (x.endsWith('*') ? name.startsWith(x.slice(0, -1)) : name === x));
	const decode = s => { try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch (e) { return s; } };

	function unwrap(url) {
		const at = url.hostname + url.pathname;
		for (const [pattern, names] of WRAPPERS) {
			if (!pattern.test(at)) continue;
			if (!names) return /^\?https?:/.test(url.search) ? url.search.slice(1) : null;
			for (const name of names) {
				const inner = url.searchParams.get(name);
				if (inner && /^https?:\/\//i.test(inner)) return inner;
			}
		}
		return null;
	}

	// The link is edited as text, not rebuilt, so everything kept stays exactly as it was
	function clean(link) {
		const removed = [], skipped = [];
		let url;
		for (let i = 0; i < 6; i++) {
			try { url = new URL(link); } catch (e) { return { link, removed, skipped, short: false }; }
			const inner = unwrap(url);
			if (!inner) break;
			skipped.push(url.hostname.replace(/^www\./, ''));
			link = inner;
		}
		const host = url.hostname.toLowerCase(), sites = SITES.filter(s => s.host.test(host) && (!s.only || s.only.test(url.pathname)));
		let [, base, search = '', hash = ''] = link.match(/^([^?#]*)(\?[^#]*)?(#[\s\S]*)?$/);

		const kept = search.slice(1).split('&').filter(part => {
			if (!part) return false;
			const name = decode(part.split('=')[0]).toLowerCase();
			const all = sites.find(s => s.dropAll);
			const drop = all ? !all.keep.includes(name) : listed(name, EVERYWHERE) || sites.some(s => listed(name, s.drop));
			if (drop) removed.push(decode(part.split('=')[0]));
			return !drop;
		});

		const shaped = sites.find(s => s.path);
		if (shaped) {
			const [, start, path] = base.match(/^([a-z][a-z0-9+.-]*:\/\/[^/]*)(.*)$/i), next = shaped.path(path);
			if (next !== path) { base = start + next; removed.push('extra text in the address'); }
		}
		if (/^#(utm_|xtor=|at_medium|fbclid|Echobox=)/i.test(hash)) { removed.push(hash.slice(1).split('=')[0]); hash = ''; }

		return { link: base + (kept.length ? '?' + kept.join('&') : '') + hash, removed, skipped, short: SHORT.test(host) };
	}

	// ── Working on whatever was pasted ───────────

	function cleanText(text) {
		const total = { text, links: [], removed: [], skipped: [], short: false };
		const one = raw => {
			const r = clean(raw);
			total.links.push(r.link);
			total.removed.push(...r.removed);
			total.skipped.push(...r.skipped);
			total.short = total.short || r.short;
			return r.link;
		};
		const bare = text.trim();
		if (/^(?!https?:)[a-z0-9-]+(\.[a-z0-9-]+)+([/?#]\S*)?$/i.test(bare)) {  // example.com/page, with no https://
			total.text = one('https://' + bare);
			return total;
		}
		total.text = text.replace(/https?:\/\/[^\s<>"“”]+/gi, match => {
			// Punctuation at the end belongs to the sentence, and so does a bracket with no partner
			let end = '';
			for (;;) {
				const last = match.slice(-1);
				if (/[.,;:!?'’*]/.test(last) || (last === ')' && match.split('(').length < match.split(')').length) || (last === ']' && !match.includes('['))) {
					end = last + end;
					match = match.slice(0, -1);
				} else break;
			}
			return one(match) + end;
		});
		if (total.links.length === 1 && text.trim() === bare && /^https?:\/\/\S+$/i.test(bare)) total.text = total.text.trim();
		return total;
	}

	return { clean, cleanText };
})();
