(() => {
  const P = window.PIECES, $ = (id) => document.getElementById(id);
  const fiche = $('fiche'), panier = $('panier');
  let courant = null, lignes = [];
  try { lignes = (JSON.parse(localStorage.getItem('nomes-panier')) || []).filter((l) => P[l.id]); } catch { lignes = []; }
  const euros = (n) => n.toLocaleString('fr-FR') + ' €';

  const dessiner = () => {
    try { localStorage.setItem('nomes-panier', JSON.stringify(lignes)); } catch { /* navigation privée */ }
    $('nb').textContent = lignes.reduce((s, l) => s + l.q, 0);
    $('lignes').replaceChildren(...lignes.map((l, i) => {
      const li = document.createElement('li'), img = new Image(), nom = document.createElement('strong'), prix = document.createElement('span'), retirer = document.createElement('button');
      img.src = `photos/${l.id}.webp`; img.alt = '';
      nom.textContent = `${P[l.id].n}, ${l.t}${l.q > 1 ? ' × ' + l.q : ''}`;
      prix.textContent = euros(P[l.id].p * l.q);
      retirer.type = 'button'; retirer.textContent = 'Retirer';
      retirer.addEventListener('click', () => { lignes.splice(i, 1); dessiner(); });
      li.append(img, nom, prix, retirer);
      return li;
    }));
    $('total').textContent = lignes.length ? 'Total : ' + euros(lignes.reduce((s, l) => s + P[l.id].p * l.q, 0)) : 'Il est vide pour le moment.';
    $('payer').hidden = !lignes.length;
    $('retour').textContent = '';
  };

  document.querySelectorAll('.voir').forEach((b) => b.addEventListener('click', () => {
    courant = b.dataset.id;
    const p = P[courant];
    $('f-img').src = `photos/${courant}.webp`; $('f-img').alt = p.a;
    $('f-nom').textContent = p.n; $('f-desc').textContent = p.d; $('f-prix').textContent = euros(p.p);
    fiche.showModal();
  }));
  $('ajouter').addEventListener('click', () => {
    const t = fiche.querySelector('input[name=taille]:checked').value;
    const deja = lignes.find((l) => l.id === courant && l.t === t);
    if (deja) deja.q++; else lignes.push({ id: courant, t, q: 1 });
    dessiner(); fiche.close(); panier.showModal();
  });
  $('ouvrir-panier').addEventListener('click', () => panier.showModal());
  $('payer').addEventListener('click', () => { $('retour').textContent = 'C’est un aperçu : sur le vrai site, le paiement par carte s’ouvre ici.'; });
  [fiche, panier].forEach((d) => {
    d.querySelector('[data-fermer]').addEventListener('click', () => d.close());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  });
  document.querySelectorAll('.alerte').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    f.querySelector('.retour').textContent = /.+@.+\..+/.test(f.mel.value) ? 'C’est noté. Sur le vrai site, l’adresse arrive dans votre liste.' : 'Il manque une adresse e-mail valide.';
  }));
  dessiner();
})();
