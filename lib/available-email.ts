import { unsubscribeUrl } from "./links";
import { RELEASES } from "./releases";
import { NOTIFY_FROM, SITE_URL } from "./site";
import { fmtLong, TYPE_LABEL } from "./tracker";

export type AvailableEmailContent = {
  subject: string;
  text: string;
  html: string;
};

type Notice = {
  name: string;
  short: string;
  date: string;
  kind: string;
  summary: string;
  sourceUrl: string;
  sourceLabel: string;
  preheader: string;
};

function esc(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function senderAddress(from: string): string {
  const match = from.match(/<([^<>]+)>/);
  return (match?.[1] ?? from).trim();
}

function noticeFor(version: string): Notice {
  const name = `Grok ${version}`;
  const release = RELEASES.find((item) => item.short === version);
  if (!release) {
    const summary = `${name} est disponible sur le catalogue xAI.`;
    return {
      name,
      short: version,
      date: "Sur le catalogue",
      kind: "Disponible",
      summary,
      sourceUrl: SITE_URL,
      sourceLabel: "Grok Tracker",
      preheader: summary,
    };
  }
  const date = fmtLong(release.date);
  return {
    name,
    short: version,
    date,
    kind: TYPE_LABEL[release.type],
    summary: release.summary,
    sourceUrl: release.source,
    sourceLabel: release.sourceLabel,
    preheader: `${name} est sorti le ${date}. Résumé, type et source sur Grok Tracker.`,
  };
}

function textOf(notice: Notice, unsub: string): string {
  return [
    `${notice.name} est disponible sur le catalogue xAI.`,
    "",
    `Sortie le : ${notice.date}`,
    `Type : ${notice.kind}`,
    notice.summary,
    `Source : ${notice.sourceLabel}`,
    notice.sourceUrl,
    "",
    SITE_URL,
    "",
    `Se désinscrire : ${unsub}`,
  ].join("\n");
}

function htmlOf(notice: Notice, unsub: string, from: string): string {
  const name = esc(notice.name);
  const short = esc(notice.short);
  const date = esc(notice.date);
  const kind = esc(notice.kind);
  const summary = esc(notice.summary);
  const sourceUrl = esc(notice.sourceUrl);
  const sourceLabel = esc(notice.sourceLabel);
  const preheader = esc(notice.preheader);
  const unsubHref = esc(unsub);
  const fromAddress = esc(from);
  const site = esc(SITE_URL);
  const host = esc(new URL(SITE_URL).host);

  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Nouveau modèle Grok : ${name}</title>
<!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
  body{margin:0;padding:0;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
  table{border-collapse:collapse}
  img{border:0;display:block}
  @media only screen and (max-width:620px){
    .wrap{width:100%!important}
    .px{padding-left:24px!important;padding-right:24px!important}
    .big{font-size:84px!important}
    .big-g{font-size:44px!important}
    .stack{display:block!important;width:100%!important;padding:0 0 18px 0!important;border-right:0!important}
    .stack-in{padding-left:0!important}
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:#e9e6df;">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${preheader}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#e9e6df" style="background-color:#e9e6df;">
  <tr>
    <td align="center" style="padding:32px 12px 48px 12px;">
      <table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;">
        <tr>
          <td align="right" style="padding:0 4px 14px 4px;font-family:'JetBrains Mono','Courier New',Courier,monospace;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#6f6c66;">
            <a href="${site}" style="color:#6f6c66;text-decoration:underline;">Voir dans le navigateur</a>
          </td>
        </tr>
      </table>
      <table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#f3f1ec" style="width:600px;background-color:#f3f1ec;">
        <tr>
          <td class="px" style="padding:30px 40px 22px 40px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="left" style="font-family:'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:17px;font-weight:500;color:#0e0e0e;">
                  <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background-color:#ff4d1c;vertical-align:middle;">&nbsp;</span>&nbsp;&nbsp;Grok<span style="color:#b5b1a8;">&nbsp;/&nbsp;</span>Tracker
                </td>
                <td align="right" style="font-family:'JetBrains Mono','Courier New',Courier,monospace;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#6f6c66;">
                  Alerte sortie
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr><td class="px" style="padding:0 40px;"><div style="height:1px;line-height:1px;font-size:1px;background-color:#d9d5cc;">&nbsp;</div></td></tr>
        <tr>
          <td class="px" style="padding:40px 40px 0 40px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="font-family:'JetBrains Mono','Courier New',Courier,monospace;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#ff4d1c;border:1px solid #ff4d1c;border-radius:999px;padding:6px 11px;">Nouvelle version sortie</td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td class="px" style="padding:34px 40px 44px 40px;font-family:'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif;color:#0e0e0e;letter-spacing:-4px;line-height:1;">
            <span class="big-g" style="font-size:64px;font-weight:300;letter-spacing:-4px;">Grok</span>&nbsp;<span class="big" style="font-size:132px;font-weight:500;letter-spacing:-9px;">${short}</span>
          </td>
        </tr>
        <tr>
          <td class="px" style="padding:0 40px;">
            <div style="height:1px;line-height:1px;font-size:1px;background-color:#0e0e0e;">&nbsp;</div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="stack" width="50%" valign="top" style="padding:22px 20px 24px 0;border-right:1px solid #d9d5cc;">
                  <div style="font-family:'JetBrains Mono','Courier New',Courier,monospace;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#6f6c66;padding-bottom:8px;">Sortie le</div>
                  <div style="font-family:'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:24px;font-weight:500;letter-spacing:-0.5px;color:#0e0e0e;">${date}</div>
                </td>
                <td class="stack stack-in" width="50%" valign="top" style="padding:22px 0 24px 24px;">
                  <div style="font-family:'JetBrains Mono','Courier New',Courier,monospace;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#6f6c66;padding-bottom:8px;">Type</div>
                  <div style="font-family:'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:24px;font-weight:500;letter-spacing:-0.5px;color:#0e0e0e;">${kind}</div>
                </td>
              </tr>
            </table>
            <div style="height:1px;line-height:1px;font-size:1px;background-color:#d9d5cc;">&nbsp;</div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td valign="top" style="padding:22px 0 24px 0;">
                  <div style="font-family:'JetBrains Mono','Courier New',Courier,monospace;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#6f6c66;padding-bottom:8px;">En bref</div>
                  <div style="font-family:'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:18px;line-height:1.5;color:#2a2a28;">${summary}</div>
                </td>
              </tr>
            </table>
            <div style="height:1px;line-height:1px;font-size:1px;background-color:#d9d5cc;">&nbsp;</div>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td valign="top" style="padding:22px 0 24px 0;">
                  <div style="font-family:'JetBrains Mono','Courier New',Courier,monospace;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#6f6c66;padding-bottom:8px;">Source</div>
                  <div style="font-family:'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;color:#2a2a28;"><a href="${sourceUrl}" style="color:#2a2a28;text-decoration:underline;">${sourceLabel}&nbsp;↗</a></div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td class="px" style="padding:36px 40px 48px 40px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" bgcolor="#0e0e0e" style="background-color:#0e0e0e;border-radius:999px;">
                  <a href="${site}" target="_blank" style="display:inline-block;padding:15px 26px;font-family:'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:16px;font-weight:500;color:#f3f1ec;text-decoration:none;border-radius:999px;">Voir sur Grok Tracker&nbsp;&nbsp;↗</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td class="px" bgcolor="#0e0e0e" style="background-color:#0e0e0e;padding:30px 40px 32px 40px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="font-family:'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:15px;font-weight:500;color:#f3f1ec;padding-bottom:14px;">
                  <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background-color:#ff4d1c;vertical-align:middle;">&nbsp;</span>&nbsp;&nbsp;Grok<span style="color:#6f6c66;">&nbsp;/&nbsp;</span>Tracker
                </td>
              </tr>
              <tr>
                <td style="font-family:'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif;font-size:13px;line-height:1.6;color:#a39e95;">
                  Tu reçois cet e-mail parce que tu t'es inscrit aux alertes de Grok Tracker.<br>
                  Expéditeur : <a href="mailto:${fromAddress}" style="color:#a39e95;text-decoration:underline;">${fromAddress}</a>
                </td>
              </tr>
              <tr>
                <td style="padding-top:16px;font-family:'JetBrains Mono','Courier New',Courier,monospace;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#a39e95;">
                  <a href="${unsubHref}" style="color:#f3f1ec;text-decoration:underline;">Se désinscrire</a>
                  <br><a href="${site}" style="display:inline-block;margin-top:10px;color:#a39e95;text-decoration:underline;white-space:nowrap;">${host}</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>
`;
}

export function buildAvailableEmail(
  version: string,
  unsubToken: string,
): AvailableEmailContent {
  const notice = noticeFor(version);
  const unsub = unsubscribeUrl(unsubToken);
  return {
    subject: `Nouveau modèle Grok : ${notice.name}`,
    text: textOf(notice, unsub),
    html: htmlOf(notice, unsub, senderAddress(NOTIFY_FROM)),
  };
}
