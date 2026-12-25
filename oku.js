await (async () => {
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  for (let i = 0; i < 40 && !(window.$?.fn?.dataTable?.tables().length); i++) await bekle(250);
  const el = $.fn.dataTable.tables()[0], D = $(el).DataTable(), o = [];
  const git = f => new Promise((r, j) => { $(el).one('draw.dt', () => setTimeout(r, 150)); setTimeout(() => j(Error('zaman aşımı')), 9000); f(); });
  await git(() => D.page.len(100).draw());
  const n = D.page.info().pages; o.push(...D.rows().data().toArray());
  for (let p = 1; p < n; p++) { await git(() => D.page(p).draw('page')); o.push(...D.rows().data().toArray()); }
  const t = s => (s || '').replace(/\s+/g, ' ').trim();
  const f = x => [new Date(+x.DuyuruTarihi.match(/\d+/)[0] + 3 * 36e5).toISOString().slice(0, 10), ...['FirmaAdi','Marka','UrunAdi','Uygunsuzluk','PartiSeriNo','FirmaIlce','FirmaIl','UrunGrupAdi'].map(k => t(x[k]))].join('\t');
  const ad = /SagligiTehlikeye/i.test(location.href) ? 'S' : /Liste2/i.test(location.href) ? 'T2' : 'T1';
  sessionStorage['liste' + ad] = `=====${ad} ${D.page.info().recordsTotal}\n` + o.map(f).join('\n');
  if (ad !== 'T1') return ad + ' ' + o.length;
  return ['S', 'T2', 'T1'].map(k => sessionStorage['liste' + k] || '').join('\n');
})()
