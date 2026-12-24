# Wissem UI — consignes de projet

Wissem UI est le système de design partagé et le Nuxt Layer des produits compatibles de Wissem’s Industries. Le paquet est publié sur GitHub Packages, pas sur GHCR.

## Architecture et contrats

- Le paquet étend Nuxt avec le thème et les valeurs par défaut de Nuxt UI, Tailwind et les icônes. Les applications consommatrices déclarent `@wissem-industries/ui` dans `extends`.
- Ne pas créer de wrappers de composants sans besoin démontré; les consommateurs gardent leurs propres pages, comportements et règles métier. Les composants d'application (`WPageHeader`, `WStatTiles`, `WFilterBar`, `WPill`, `WSection`, `WActionBar`, `WEmptyState`, `WAuthGate`…) servent Stages et Housing : sans règle métier, textes par props.
- Les applications compatibles utilisent `UApp` à la racine. Le favicon fourni est remplaçable par `public/favicon.ico` dans un produit.
- Le Layer fournit `app/error.vue` (`WStatusPage` : 404, 403, 500, maintenance, hors ligne, bientôt) : une application n'écrit pas sa propre page d'erreur sans besoin, elle peut réutiliser `WStatusPage` avec ses textes. Textes en français et en anglais dans `app/utils/wi-status.ts`.
- Typographie : Funnel Display pour les titres (`h1` à `h3`, `font-display`), Funnel Sans pour le texte, Geist Mono pour les libellés et le code, toutes locales au paquet (`@fontsource-variable`) ; ne pas réintroduire une dépendance aux Google Fonts pour le rendu normal.
- Accent : quatre palettes dans `tokens.css`, toutes disponibles à l'exécution (`useAppConfig().ui.colors.primary`) : `wsm-electric` (l'ancien `#7F00FF`), `wsm-amethyst`, `wsm-dusk` et `wsm-plum` (Prune, par défaut). `wsm-violet` reste un alias de Prune pour les anciens consommateurs. Les règles internes lisent `--ui-color-primary-*`, jamais une palette nommée. Libellés violets : nuance 800 en clair, 300 en sombre (4,5:1 sur la teinte, vérifié pour les quatre palettes). Ne pas modifier les palettes Tailwind ni les couleurs de statut pour ajuster l'accent.
- Couleurs de statut : elles servent aussi au texte, donc nuances 700 ou 800 en clair et 400 en sombre (`tokens.css`), 4,5:1 sur la page comme sur leur propre teinte. Une règle posée dans `:root` vaut aussi en sombre : redonner la valeur dans `.dark`.
- `server/plugins/body-limit.ts` borne le corps des requêtes à `runtimeConfig.wiMaxBodyBytes` (1 Mo) avant sa lecture : l'entrée Bun de Nitro le garde entier en mémoire, et un contrôle dans une route arrive trop tard. Une application qui reçoit des fichiers relève cette valeur, jamais au-delà de son besoin.
- `testing/page.js` (`inspectPage`, `visitors`) est la visite de page commune à toutes les applications : erreurs de script, requêtes en échec ou extérieures, accessibilité (axe), débordement, titre principal. `e2e/accessibility.e2e.ts` la passe sur chaque page du terrain d'essai : y ajouter tout nouveau composant. Un nouveau contrôle général s'ajoute dans ce fichier, pas dans une application.
- Aucun aplat de couleur pleine sur les boutons et les contrôles (`controls.css`) : le bouton principal est en verre violet (teinte, reflet, bord violet), le secondaire en contour violet sans teinte ; cases, radios et interrupteurs cochés prennent une teinte violette avec un bord violet.
- Champs, listes, cases, boutons radio et interrupteurs éteints : bord `--wi-field-edge`, à 3:1 au moins sur la page comme sur une carte, dans les deux thèmes. `e2e/accessibility.e2e.ts` le mesure sur les pixels de la page `/components`, où tout nouveau contrôle doit figurer. `axe` ne voit pas ce défaut.
- Messages flottants : sur téléphone, ils s'affichent au-dessus de la barre d'actions (`controls.css`). Dans une fenêtre ouverte, un refus s'écrit dans le formulaire : un message flottant couvrirait les boutons du bas et resterait muet pour un lecteur d'écran.
- Pages sans Vue (règle Nuxt `noScripts`, module `modules/light.ts`, 1.6.0) : les comportements des composants sont écrits une seule fois, en DOM simple, dans `app/light/behaviors.ts` ; les composants Vue et le script léger (`app/light/index.ts`) les appellent tous les deux. Un nouveau comportement de composant suit la même règle et se teste dans les deux cas (`e2e/light.e2e.ts`). Les liens de langue et les téléchargements restent exclus de la préparation au survol, sinon la langue mémorisée change sans clic.
- Styles : `componentDetection` n'envoie que ceux des composants trouvés dans les gabarits ; un composant appelé par son nom seulement se déclare dans l'application.
- Survol des cartes `WGlassCard` : une carte statique (texte, compétences, langues, coordonnées, formulaire) garde le halo violet qui suit le pointeur, sans soulèvement ni bord violet ; une carte interactive (elle mène quelque part ou porte les actions d'un élément, comme une carte de projet) prend `interactive` : soulèvement court et bord violet, sans halo. `:halo="false"` reste une exception justifiée, pas l'usage courant. Les consommateurs ne recréent pas ces effets dans leur CSS.
- Ce paquet n’est pas l’identité métier de produits nécessitant un système sectoriel tel que DSFR; leurs besoins restent dans leurs dépôts.

## Stack et publication

- Nuxt 4, Vue 3, TypeScript, Nuxt UI 4, Tailwind CSS 4, Bun 1.5.x et Biome 2.
- Installer avec `bun install --frozen-lockfile`. `bun run check` exécute lint, typecheck, build du playground et vérification du paquet.
- Vérifier la compatibilité et le lockfile de chaque consommateur avant de modifier une API du Layer ou de monter la version publiée.
- Versions : SemVer, CHANGELOG tenu à chaque PR (section `Unreleased`), montée par `bun run release <x.y.z>` dans une PR `chore(release): vX.Y.Z`. Woodpecker publie le paquet npm `@wissem-industries/ui` dans GitHub Packages sur le tag `vX.Y.Z`. Garder son secret d’écriture uniquement dans la CI et le token de lecture dans la configuration utilisateur des consommateurs.
- Respecter les conventions communes de Wissem's Industries, notamment les images Alpine/Bun et l’encodage UTF-8 BOM pour les scripts PowerShell.
- Mettre à jour ce fichier automatiquement quand Wissem formule une règle durable de design system; reporter les règles transverses au dépôt central.

- TypeScript 7 : utiliser Golar (golar et @golar/vue) pour les composants Vue, via le CLI Nuxt exécuté avec Node. Les images de validation installent nodejs ; préserver ce choix dans les workflows push, PR et tag.
