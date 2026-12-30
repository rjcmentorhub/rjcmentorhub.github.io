/* Auto-formation : étapes, nouveaux modules (n1 à n28) et compléments des huit premiers (m1 à m8).
   S = [titre, texte] ; lignes « - » liste, « | » tableau, « > » exemple, « ! » attention. X = exercices : r = nombre attendu (tol = écart accepté), g = points à vérifier, c = corrigé. E = erreurs. Q = [question, [bonne réponse d'abord, …], explication].
   Les données chiffrées des exercices sont inventées pour apprendre. */
window.RJ_MODULES = (() => {
'use strict';
const ETAPES = [
['A', 'Découvrir la recherche', 'cible', 'Comprendre le travail du chercheur, choisir un sujet et montrer d\'où vient le problème.'],
['B', 'Construire l\'objet', 'question', 'Passer du sujet à une question, à des objectifs et à des hypothèses qui se tiennent.'],
['C', 'Lire et cadrer', 'livre', 'Trouver les bons textes, les lire vite et bien, s\'en servir sans plagier.'],
['D', 'Préparer le terrain', 'methode', 'Choisir le plan, les personnes et les outils, dans le respect de chacun.'],
['E', 'Analyser les chiffres', 'graph', 'Du fichier propre à la régression, avec des calculs refaits pas à pas.'],
['F', 'Analyser les paroles', 'groupe', 'Transcrire, coder, construire des thèmes et prouver le sérieux du travail.'],
['G', 'Rédiger et soutenir', 'plume', 'Écrire chaque chapitre, préparer l\'oral, puis faire vivre le travail.'],
];
const ORDRE = ['n1','m1','n2', 'm2','n3', 'n4','n5','m3','n6','n7','n27', 'm4','n8','m5','n9','n10','n11','n12','n28', 'n13','m6','n14','n15','n16','n17','n18','n19','n20', 'n21','n22', 'm7','n24','n23','m8','n25','n26'];
const N = {};

N.n1 = { et: 'A', ic: 'cible', t: 'Comprendre ce qu\'est la recherche', min: 20, lab: 'q', obj: ['Distinguer une opinion d\'un résultat de recherche', 'Reconnaître les étapes du travail', 'Observer sans juger'],
S: [
['Savoir commun et savoir scientifique', `Dans la vie de tous les jours, nous croyons beaucoup de choses. « Les jeunes ne lisent plus. » « Le marché est plus cher le vendredi. » Ces phrases peuvent être vraies. Mais personne ne les a vérifiées.
La recherche commence quand on accepte de vérifier. Elle pose une question, recueille des preuves avec une méthode connue, puis montre tout le chemin. Un autre chercheur doit pouvoir refaire le même chemin.
| Opinion | Résultat de recherche
| « Les gens ne vont plus au dispensaire. » | « 42 personnes sur 120 interrogées en mars disent avoir évité le dispensaire. »
| Vient d'une impression | Vient d'une observation organisée
| Ne dit pas comment on sait | Dit qui, où, quand et comment
| Difficile à contredire | Peut être contredit par d'autres données`],
['Quatre qualités à garder', `- **Le doute** : je peux me tromper, donc je vérifie.
- **La preuve** : chaque affirmation s'appuie sur une donnée ou sur une source.
- **La transparence** : je dis ce que j'ai fait, même ce qui a mal marché.
- **La prudence** : je ne dis pas plus que ce que mes données permettent.
> Vous interrogez 30 commerçantes de Pétion-Ville. Vous pouvez parler de ces 30 personnes. Vous ne pouvez pas écrire « les commerçantes d'Haïti pensent que… ».`],
['Le cycle de la recherche', `Un travail suit presque toujours le même cycle. On observe, on lit, on pose une question, on choisit une méthode, on recueille, on analyse, on discute, puis on ouvre une nouvelle question.
Ce cycle n'est pas une ligne droite. Après trois lectures, votre question change souvent. C'est normal. Un étudiant qui change sa question après avoir lu travaille bien.`],
['Trois façons de chercher', `- **Décrire** : combien, qui, où, quand ? Exemple : combien de ménages traitent leur eau ?
- **Comprendre** : quel sens les personnes donnent-elles à leur expérience ? Exemple : comment les mères parlent-elles de l'eau du puits ?
- **Expliquer** : qu'est-ce qui est lié à quoi ? Exemple : la formation des ménages est-elle liée au traitement de l'eau ?
Votre sujet entre surtout dans une de ces trois familles. Gardez-la en tête : elle guidera la méthode.`],
],
X: [
{ q: 'Transformez cette opinion en question de recherche : « Les étudiants d\'aujourd\'hui ne travaillent pas sérieusement. »', g: ['Le mot « sérieusement » est remplacé par quelque chose d\'observable', 'Le groupe et le lieu sont précisés', 'La phrase est une vraie question, sans jugement'], c: `Une réponse possible : « Combien d'heures par semaine les étudiants de deuxième année de la faculté X consacrent-ils au travail personnel, et de quoi ce temps dépend-il ? » Le jugement a disparu. On peut maintenant mesurer.` },
{ q: 'Observez un lieu pendant dix minutes (une cour, un marché, une salle). Écrivez cinq phrases, sans un seul adjectif de jugement.', g: ['Chaque phrase dit ce que l\'on voit ou entend', 'L\'heure et le lieu sont notés', 'Aucun mot comme « beau », « sale », « paresseux »'], c: `Exemple : « 10 h 05, entrée de la bibliothèque. Onze personnes attendent. Quatre regardent leur téléphone. Le surveillant ouvre à 10 h 12. » Ces notes sont des données. « Les étudiants s'ennuient » est déjà une interprétation.` },
],
E: ['Chercher à prouver ce que l\'on croit déjà, au lieu de chercher à savoir.', 'Parler de tout un pays à partir de quelques personnes.', 'Cacher un résultat qui dérange. Un résultat inattendu est souvent le plus intéressant.'],
Q: [
['Laquelle de ces phrases vient d\'une recherche ?', ['Sur 200 élèves interrogés en mai, 64 disent travailler le soir à la bougie', 'Tout le monde sait que les élèves manquent de lumière', 'Je pense que l\'électricité est un vrai problème', 'Les élèves devraient mieux s\'organiser le soir'], 'Elle dit qui, combien et quand : on peut la vérifier.'],
['Pourquoi décrire sa méthode en détail ?', ['Pour qu\'un autre puisse vérifier ou refaire le travail', 'Pour atteindre le nombre de pages demandé', 'Pour montrer que l\'on connaît des mots savants', 'Pour éviter de présenter ses résultats'], 'La transparence permet le contrôle par les autres.'],
['Votre question change après vos premières lectures. Que faut-il en penser ?', ['C\'est normal : lire aide à mieux poser la question', 'C\'est un échec : il faut changer de sujet', 'C\'est interdit après le dépôt de l\'idée', 'C\'est le signe que les lectures sont mauvaises'], 'Le cycle de la recherche revient plusieurs fois sur la question.'],
['« Quel sens les pêcheurs donnent-ils à la baisse des prises ? » Cette question cherche surtout à…', ['Comprendre', 'Compter', 'Prédire', 'Classer'], 'Elle porte sur le sens donné par les personnes.'],
['Vos données contredisent votre idée de départ. Vous…', ['Les présentez et cherchez à les expliquer', 'Les retirez du travail pour rester cohérent', 'Recommencez jusqu\'à obtenir le bon résultat', 'Changez les chiffres les plus éloignés'], 'Un résultat inattendu est un vrai résultat.'],
] };

N.n2 = { et: 'A', ic: 'cible', t: 'Mettre un sujet en contexte', min: 25, lab: 'q', obj: ['Partir d\'un fait vérifiable', 'Aller du général au particulier', 'Choisir des chiffres solides et datés'],
S: [
['À quoi sert le contexte ?', `Le contexte montre au lecteur d'où vient le problème. Il répond à trois questions : que se passe-t-il ? où et depuis quand ? pourquoi est-ce important maintenant ?
Ce n'est pas l'histoire du monde. Chaque phrase doit rapprocher le lecteur de votre sujet.`],
['La forme de l\'entonnoir', `On part large, puis on resserre.
| Niveau | Ce que l'on dit | Exemple : l'eau en milieu rural
| Monde ou région | Un fait général, avec source | L'accès à l'eau potable reste un objectif international
| Pays | La situation en Haïti | Écart entre villes et campagnes
| Lieu d'étude | Ce que l'on sait de la commune | Nombre de points d'eau, distance
| Problème précis | Ce qui étonne ou manque | Des points d'eau existent mais beaucoup de ménages ne les utilisent pas
Un paragraphe par niveau suffit souvent. Le dernier niveau conduit à la problématique.`],
['Choisir un bon chiffre', `Un chiffre utile porte quatre informations : la valeur, l'année, la population concernée, la source.
> Faible : « Beaucoup d'Haïtiens n'ont pas d'eau potable. »
> Solide : « En [année], [x] % de la population rurale utilisait un service d'eau de base (Banque mondiale, [année de publication]). »
Ouvrez la page « Observatoire d'Haïti » du site : chaque courbe donne la valeur, l'année et le lien de la source. Copiez les trois.
! En Haïti, le dernier recensement général complet date de 2003. Les chiffres de population plus récents sont des projections. Écrivez-le.`],
['Écrire les transitions', `Le contexte se lit comme un raisonnement, pas comme une liste. Reliez les paragraphes :
- « Cette situation est plus marquée en… »
- « Pourtant, à [lieu], on observe que… »
- « Ce constat étonne, car… »
Le mot « pourtant » est précieux. Il annonce un écart entre ce que l'on attend et ce que l'on voit. C'est là que naît le problème de recherche.`],
],
X: [
{ q: 'Remettez ces phrases dans l\'ordre de l\'entonnoir : (1) À Kenscoff, trois écoles ont fermé leur cantine cette année. (2) L\'alimentation joue un rôle dans l\'apprentissage. (3) En Haïti, les cantines dépendent souvent de partenaires extérieurs. (4) Pourtant, aucune étude locale ne décrit l\'effet de ces fermetures.', g: ['Vous commencez par la phrase la plus générale', 'La phrase avec « pourtant » vient en dernier'], c: `Ordre : 2, 3, 1, 4. On va de l'idée générale au pays, puis au lieu, puis au manque. (Situation inventée pour l'exercice.)` },
{ q: 'Écrivez le contexte de votre sujet en quatre paragraphes de cinq lignes au plus.', g: ['Chaque chiffre a une année et une source', 'Chaque paragraphe rapproche du lieu d\'étude', 'Le dernier paragraphe contient un écart, un manque ou une surprise'], c: `Relisez la première phrase de chaque paragraphe, l'une après l'autre. Si ces quatre phrases racontent déjà votre raisonnement, le plan est bon.` },
],
E: ['Commencer par « Depuis la nuit des temps » ou par une définition de dictionnaire.', 'Donner un chiffre sans année ni source.', 'Rester au niveau du pays et ne jamais arriver au lieu d\'étude.', 'Donner déjà les résultats ou les solutions.'],
Q: [
['Quel est le meilleur début pour un contexte ?', ['Un fait récent, avec sa date et sa source', 'Une citation célèbre sur la vie', 'La définition du mot « recherche »', 'La liste de vos résultats'], 'Un fait vérifiable accroche et installe le problème.'],
['L\'entonnoir signifie que l\'on va…', ['Du général au lieu d\'étude précis', 'Du lieu d\'étude vers le monde entier', 'Des résultats vers la question', 'Du passé lointain vers le futur'], 'On resserre jusqu\'au problème étudié.'],
['Que manque-t-il ici : « 60 % des ménages sont concernés » ?', ['L\'année, le lieu et la source', 'Un adjectif plus fort', 'Une deuxième décimale', 'Le nom du directeur'], 'Sans ces trois éléments, le chiffre ne peut pas être vérifié.'],
['Un chiffre de population haïtienne pour 2025 est…', ['Une projection, à signaler comme telle', 'Un comptage complet de l\'année', 'Impossible à trouver', 'Toujours faux'], 'Le dernier recensement général complet date de 2003.'],
['À quoi sert le mot « pourtant » dans un contexte ?', ['Il annonce l\'écart qui crée le problème', 'Il remplace une source absente', 'Il termine la conclusion', 'Il introduit la bibliographie'], 'L\'écart entre l\'attendu et l\'observé fait naître la question.'],
] };

N.n3 = { et: 'B', ic: 'question', t: 'Objectifs, variables et tableau de cohérence', min: 30, lab: 'o', obj: ['Écrire des objectifs vérifiables', 'Reconnaître les variables', 'Contrôler que tout se tient sur une page'],
S: [
['Un objectif général, trois ou quatre objectifs précis', `L'objectif général reprend la question centrale avec un verbe. Les objectifs spécifiques la découpent en étapes que l'on peut finir.
| Verbes utiles | Verbes à éviter
| décrire, mesurer, comparer | connaître, savoir
| identifier, analyser | s'intéresser à, réfléchir à
| tester, estimer | sensibiliser, résoudre
> Question : dans quelle mesure la participation aux réunions d'eau est-elle liée à l'accès à l'eau ?
> Objectif général : analyser le lien entre la participation des ménages et leur accès à l'eau.
> Objectifs spécifiques : 1) décrire l'accès selon la zone ; 2) comparer l'accès des participants et des autres ; 3) comprendre pourquoi certains ménages ne participent pas.`],
['Les variables', `Une variable est une caractéristique qui change d'une personne à l'autre.
- **Variable expliquée** (dépendante) : ce que l'on veut comprendre. Ici, l'accès à l'eau.
- **Variable explicative** (indépendante) : ce que l'on croit lié à la première. Ici, la participation.
- **Variable de contrôle** : ce qui pourrait brouiller le lien. Ici, la zone et le revenu.
Pour les trouver, dites votre hypothèse à voix haute : « Je pense que X change quelque chose à Y. » X explique, Y est expliquée.`],
['L\'hypothèse qui peut être contredite', `Une hypothèse utile annonce une direction et peut perdre.
> Faible : « La participation a une influence. »
> Solide : « Les ménages qui participent aux réunions ont plus souvent accès à l'eau que les autres. »
En recherche qualitative, on remplace souvent les hypothèses par des propositions ou par des questions secondaires. C'est normal : on part ouvert.`],
['Le tableau de cohérence', `C'est l'outil le plus rentable du mémoire. Une page montre si tout se tient.
| Question secondaire | Objectif | Hypothèse | Variables | Outil | Analyse
| L'accès diffère-t-il selon la participation ? | Comparer l'accès des deux groupes | Les participants ont plus souvent accès | Participation, accès | Questionnaire, questions 8 et 12 | Khi-deux
| Pourquoi ne pas participer ? | Comprendre les raisons | (question ouverte) | Raisons données | Entretien, thème 2 | Analyse thématique
Lisez chaque ligne de gauche à droite. Une case vide montre un travail à faire. Une colonne sans question montre un travail inutile.`],
],
X: [
{ q: 'Dans l\'hypothèse « Les élèves qui prennent un petit déjeuner obtiennent de meilleures notes », quelles sont la variable explicative, la variable expliquée et une variable de contrôle possible ?', g: ['Explicative : le petit déjeuner', 'Expliquée : la note', 'Contrôle : un élément lié aux deux, comme le revenu de la famille'], c: `Le revenu est un bon contrôle : une famille plus aisée donne plus souvent un petit déjeuner et paie aussi plus facilement des cours. Sans ce contrôle, on pourrait croire à tort que le repas explique tout.` },
{ q: 'Corrigez ces objectifs : a) « Sensibiliser les jeunes au danger des motos. » b) « Connaître les accidents. »', g: ['Le verbe est observable', 'Le groupe, le lieu et la période apparaissent'], c: `a) Sensibiliser est une action, pas une recherche. Écrivez : « Décrire les pratiques de sécurité des chauffeurs de moto de 18 à 30 ans à Delmas en 2026. » b) « Estimer la part des chauffeurs ayant eu un accident dans les douze derniers mois. »` },
{ q: 'Remplissez une ligne du tableau de cohérence pour votre propre sujet.', g: ['La question et l\'objectif parlent de la même chose', 'L\'outil peut vraiment donner cette information', 'L\'analyse correspond au type de données'], c: `Test rapide : si vous retirez l'outil de la ligne, pouvez-vous encore répondre à la question ? Si oui, l'outil ne sert à rien. Si la question n'a aucun outil, elle restera sans réponse.` },
],
E: ['Écrire sept ou huit objectifs. Trois ou quatre suffisent.', 'Confondre l\'objectif de la recherche et l\'objectif d\'un projet d\'action.', 'Poser une hypothèse qui ne peut jamais être fausse.', 'Changer un mot clé entre la question, l\'objectif et l\'outil.'],
Q: [
['Quel objectif est vérifiable ?', ['Comparer le taux de réussite de deux écoles en 2025', 'S\'intéresser à la réussite scolaire', 'Améliorer le système éducatif', 'Réfléchir à l\'avenir des élèves'], '« Comparer » dit ce qui sera fait, et l\'on saura quand c\'est fini.'],
['Dans « le revenu influence l\'épargne », la variable expliquée est…', ['L\'épargne', 'Le revenu', 'L\'influence', 'Le ménage'], 'C\'est ce que l\'on cherche à comprendre.'],
['Une variable de contrôle sert à…', ['Éviter d\'attribuer à X un effet qui vient d\'ailleurs', 'Surveiller les enquêteurs sur le terrain', 'Augmenter la taille de l\'échantillon', 'Corriger les fautes du questionnaire'], 'Elle prend en compte ce qui est lié aux deux variables.'],
['Dans le tableau de cohérence, une question sans outil signifie…', ['Qu\'elle restera sans réponse si rien ne change', 'Qu\'elle est la plus importante', 'Qu\'il faut une hypothèse de plus', 'Que l\'analyse sera qualitative'], 'Il faut ajouter l\'outil ou retirer la question.'],
['Quelle hypothèse peut être contredite ?', ['Les femmes épargnent plus souvent que les hommes dans ce marché', 'L\'épargne peut avoir une influence', 'L\'argent est important pour vivre', 'Il existe des gens qui épargnent'], 'Les données peuvent montrer l\'inverse : elle est donc testable.'],
] };
N.n4 = { et: 'C', ic: 'livre', t: 'Mener une recherche documentaire', min: 30, lab: 'eq', obj: ['Trouver ses mots-clés en français et en anglais', 'Écrire une équation de recherche', 'Tenir un journal de recherche'],
S: [
['Des idées aux mots-clés', `Coupez votre question en deux ou trois idées. Pour chaque idée, cherchez des synonymes et la traduction anglaise.
| Idée | Français | Anglais
| Eau potable | eau potable, accès à l'eau | drinking water, water access
| Participation | participation, comité, gestion communautaire | participation, community management
| Lieu | Haïti, milieu rural | Haiti, rural
Beaucoup d'études sur Haïti sont publiées en anglais. Chercher dans une seule langue fait perdre une grande partie des textes.`],
['Écrire l\'équation', `- **OU** (OR) relie les synonymes : on élargit.
- **ET** (AND) relie les idées : on resserre.
- **Guillemets** : l'expression exacte.
- **Astérisque** : le début d'un mot. particip* trouve participation, participant, participer.
> ("drinking water" OR "water access") AND (participat* OR "community management") AND (Haiti OR rural)
Trop de résultats ? Ajoutez une idée. Trop peu ? Retirez le lieu, puis comparez avec d'autres pays.`],
['Où chercher', `- Le site : la page Publications réunit des milliers de travaux haïtiens et étrangers, et la page Database classe les bases par domaine.
- Google Scholar : large, utile pour démarrer.
- HAL, Cairn, Érudit, Persée : textes en français.
- PubMed : santé. DOAJ : revues en accès libre. dLOC : Caraïbe.
- Rapports : IHSI, ministères, Banque mondiale, agences des Nations unies.
Pour un texte payant, cherchez son titre avec le mot « pdf », regardez la page de l'auteur, ou écrivez-lui poliment.`],
['Suivre le fil', `Un bon article en donne dix autres.
- Vers le passé : lisez sa liste de références.
- Vers le présent : cliquez sur « Cité par » dans Google Scholar.
Arrêtez-vous quand les mêmes auteurs reviennent toujours. C'est le signe que vous connaissez le noyau du domaine.`],
['Le journal de recherche', `Notez chaque recherche : la date, la base, l'équation, le nombre de résultats, le nombre de textes gardés. Ce journal prouve votre sérieux et vous évite de recommencer.
| Date | Base | Équation | Résultats | Gardés
| 12 mars | HAL | "eau potable" ET Haïti | 48 | 6`],
],
X: [
{ q: 'Écrivez une équation en français pour ce sujet : « les effets du téléphone sur le sommeil des adolescents ».', g: ['Trois groupes de mots, reliés par ET', 'Des synonymes reliés par OU, entre parenthèses', 'Des guillemets pour les expressions'], c: `(téléphone OU smartphone OU écran*) ET (sommeil OU "durée du sommeil" OU endormissement) ET (adolescent* OU lycéen* OU "jeunes de 12 à 18 ans").` },
{ q: 'Vous obtenez 85 résultats. 30 sont des doublons. Après lecture des titres et des résumés, vous en écartez 41. Combien de textes lisez-vous en entier ?', r: 14, tol: 0, c: `85 − 30 = 55 textes différents. 55 − 41 = 14. Ces trois nombres vont dans votre chapitre : ils montrent comment vous avez choisi.` },
],
E: ['Écrire toute sa question dans la barre de recherche.', 'Chercher seulement en français.', 'Garder un texte parce qu\'il est facile à ouvrir, non parce qu\'il est utile.', 'Télécharger cinquante PDF sans noter d\'où ils viennent.'],
Q: [
['Vous avez 12 000 résultats. Que faire d\'abord ?', ['Ajouter une idée avec ET', 'Ajouter des synonymes avec OU', 'Lire les 12 000 titres', 'Changer de sujet'], 'ET resserre la recherche.'],
['Que fait l\'astérisque dans scolar* ?', ['Il cherche tous les mots qui commencent ainsi', 'Il cherche le mot exact seulement', 'Il exclut le mot de la recherche', 'Il classe par nombre d\'étoiles'], 'scolar* trouve scolaire, scolarité, scolarisation.'],
['« Cité par » permet de trouver…', ['Des textes plus récents sur le même thème', 'Les textes plus anciens de l\'auteur', 'Le prix de l\'article', 'La version traduite'], 'On remonte vers le présent.'],
['Quand peut-on arrêter de chercher ?', ['Quand les mêmes auteurs et idées reviennent', 'Dès le dixième article trouvé', 'Quand le directeur le demande', 'Jamais, il faut tout lire'], 'C\'est la saturation documentaire.'],
['Le journal de recherche contient surtout…', ['Bases, équations, dates et nombres de textes', 'Vos impressions de la journée', 'Le texte complet des articles', 'Les notes obtenues aux examens'], 'Il rend la recherche vérifiable.'],
] };

N.n5 = { et: 'C', ic: 'livre', t: 'Lire un article et faire une fiche', min: 25, lab: 'lit', obj: ['Lire un article en trois passages', 'Remplir une fiche utile', 'Repérer les limites d\'une étude'],
S: [
['Lire en trois passages', `- **Premier passage, 5 minutes** : titre, résumé, conclusion, tableaux. Question : ce texte me sert-il ?
- **Deuxième passage, 20 minutes** : introduction, méthode, résultats. Question : qu'ont-ils fait et trouvé ?
- **Troisième passage, 40 minutes** : seulement pour les textes centraux. Question : suis-je convaincu ?
Sur trente articles, dix passent souvent au deuxième passage et cinq au troisième. Lire tout, du début à la fin, est une perte de temps.`],
['Où se cache l\'information', `| Partie | Ce que vous y prenez
| Résumé | La question et le résultat principal
| Introduction | Le manque que l'étude veut combler
| Méthode | Qui, combien, où, quel outil
| Résultats | Les chiffres ou les thèmes, sans avis
| Discussion | Le sens, les comparaisons, les limites
| Références | D'autres textes à lire`],
['La fiche de lecture', `Une fiche tient sur une page. Remplissez-la tout de suite après la lecture.
- Référence complète (vous la recopierez une seule fois).
- Question et objectif.
- Méthode : lieu, personnes, outil, analyse.
- Trois résultats, avec les pages.
- Limites, dites par l'auteur et vues par vous.
- **Pour mon travail** : à quel endroit vais-je m'en servir ?
La dernière ligne est la plus importante. Une fiche sans cette ligne reste dans un tiroir.`],
['Lire avec un œil critique', `Posez cinq questions simples :
- Qui a été étudié ? Est-ce comparable à mon terrain ?
- Combien de personnes ? Comment ont-elles été choisies ?
- La conclusion va-t-elle plus loin que les données ?
- Une autre explication est-elle possible ?
- Qui a payé l'étude ?
! Critiquer ne veut pas dire rejeter. Toute étude a des limites. Vous dites lesquelles, et ce que l'étude apporte malgré elles.`],
],
X: [
{ q: 'Résumé inventé : « Nous avons interrogé 45 étudiants volontaires d\'une université privée de Port-au-Prince. 80 % utilisent leur téléphone pour étudier. Le téléphone améliore donc la réussite des étudiants haïtiens. » Trouvez trois problèmes.', g: ['Les personnes choisies', 'Le mot « améliore »', 'Le groupe dont parle la conclusion'], c: `1) Les étudiants sont volontaires et viennent d'une seule université privée. 2) L'étude mesure un usage, pas la réussite : « améliore » n'est pas prouvé. 3) La conclusion parle des étudiants haïtiens, alors que l'on a 45 personnes d'un seul lieu.` },
{ q: 'Dans ce même résumé, combien de personnes représentent les 80 % ?', r: 36, tol: 0, c: `45 × 0,80 = 36 personnes. Revenir aux effectifs aide à juger : 80 % paraît beaucoup, 36 personnes paraît plus modeste.` },
{ q: 'Prenez un article de votre domaine. Remplissez une fiche d\'une page en 45 minutes au plus.', g: ['La référence est complète', 'Trois résultats portent un numéro de page', 'La ligne « Pour mon travail » est remplie'], c: `Demandez à une autre personne de lire votre fiche. Si elle peut vous dire ce que l'étude a trouvé, la fiche est réussie.` },
],
E: ['Recopier le résumé au lieu de faire une fiche.', 'Souligner tout le texte.', 'Oublier les numéros de page, puis devoir tout relire.', 'Croire un article parce qu\'il est publié.'],
Q: [
['Que lit-on au premier passage ?', ['Titre, résumé, conclusion et tableaux', 'Toute la méthode, ligne par ligne', 'La liste des références', 'Chaque paragraphe, dans l\'ordre'], 'Cinq minutes suffisent pour décider.'],
['Où trouver le nombre de personnes étudiées ?', ['Dans la méthode', 'Dans la discussion', 'Dans les remerciements', 'Dans les références'], 'La méthode décrit les participants.'],
['La ligne la plus utile d\'une fiche est…', ['Ce que le texte apporte à mon travail', 'Le nombre de pages du texte', 'La couleur de la couverture', 'La date de ma lecture'], 'Elle relie la lecture à la rédaction.'],
['« 40 volontaires, donc tous les jeunes » est un problème de…', ['Généralisation', 'Traduction', 'Bibliographie', 'Mise en page'], 'La conclusion dépasse les données.'],
['Une étude a des limites. Que faites-vous ?', ['Vous la citez en disant lesquelles', 'Vous la retirez toujours', 'Vous cachez les limites', 'Vous corrigez ses chiffres'], 'Toutes les études ont des limites.'],
] };

N.n6 = { et: 'C', ic: 'livre', t: 'Cadre théorique et cadre conceptuel', min: 35, lab: 'o', obj: ['Choisir une théorie utile à sa question', 'Définir les concepts', 'Dessiner son schéma conceptuel'],
S: [
['Deux cadres, deux rôles', `- **Le cadre théorique** : la paire de lunettes. Une théorie déjà connue explique comment les choses fonctionnent.
- **Le cadre conceptuel** : la carte de votre étude. Il montre vos concepts et les liens que vous allez examiner.
La théorie vient d'un auteur. Le cadre conceptuel vient de vous, à partir de la théorie et des lectures.`],
['Quelques théories et leur auteur', `| Domaine | Théorie | Auteur | Idée en une phrase
| Éducation, sociologie | Reproduction sociale | Bourdieu et Passeron (1970) | L'école favorise ceux qui ont déjà la culture qu'elle attend
| Économie | Capital humain | Becker (1964) | Se former est un investissement qui augmente les revenus
| Gestion, numérique | Acceptation de la technologie | Davis (1989) | On utilise un outil jugé utile et facile
| Psychologie, santé | Comportement planifié | Ajzen (1991) | L'intention dépend de l'attitude, des autres et du contrôle que l'on pense avoir
| Santé publique | Croyances relatives à la santé | Rosenstock (1974) | On agit si l'on se sent menacé et si l'action semble utile
| Marketing | Qualité de service (SERVQUAL) | Parasuraman, Zeithaml et Berry (1988) | La qualité vient de l'écart entre l'attendu et le reçu
| Développement | Capabilités | Sen (1999) | Le développement élargit ce que les personnes peuvent être et faire
| Environnement | Biens communs | Ostrom (1990) | Des usagers peuvent gérer ensemble une ressource, avec des règles`],
['Comment choisir', `Prenez votre question. Demandez : quelle théorie me donne des mots pour y répondre ? Une bonne théorie fournit au moins deux de vos variables ou de vos thèmes.
Une seule théorie bien utilisée vaut mieux que quatre théories résumées. Après l'avoir présentée, dites toujours : « Dans cette étude, cette théorie permet de… »
> « Selon Ostrom (1990), une ressource commune dure quand les usagers participent aux règles. Dans cette étude, cette idée permet d'examiner le lien entre la participation aux réunions et l'accès à l'eau. »`],
['Du concept à l\'indicateur', `Un concept est trop large pour être mesuré. On le découpe.
| Concept | Dimensions | Indicateurs
| Participation | Présence | Nombre de réunions suivies en 12 mois
| | Parole | A pris la parole au moins une fois (oui, non)
| | Contribution | Montant versé, jours de travail donnés
Chaque indicateur devient une question du questionnaire ou un thème de l'entretien.`],
['Dessiner le schéma', `Mettez à gauche ce qui explique, à droite ce qui est expliqué. Une flèche veut dire : « je vais examiner ce lien ». Placez les variables de contrôle en bas.
> Participation aux réunions → Accès à l'eau. En bas : zone, revenu, taille du ménage.
Chaque flèche correspond à une hypothèse. Une flèche sans hypothèse est à retirer.`],
],
X: [
{ q: 'Quelle théorie du tableau choisir pour : « Pourquoi des agents de santé n\'utilisent-ils pas la nouvelle application de suivi ? » Justifiez en deux phrases.', g: ['La théorie parle bien d\'usage d\'un outil', 'Deux idées de la théorie deviennent des variables'], c: `L'acceptation de la technologie (Davis, 1989). Elle propose deux facteurs que l'on peut mesurer : l'utilité perçue et la facilité d'usage perçue. On demandera aux agents si l'application les aide et si elle est simple.` },
{ q: 'Découpez le concept « satisfaction des patients » en trois dimensions, avec un indicateur pour chacune.', g: ['Trois dimensions différentes', 'Chaque indicateur peut être posé en une question'], c: `Exemple : accueil (le personnel m'a salué et expliqué la suite), attente (minutes entre l'arrivée et la consultation), résultat ressenti (je reviendrais dans ce centre : oui, non).` },
],
E: ['Présenter une théorie et ne plus jamais en parler après.', 'Citer une théorie sans avoir lu un texte de son auteur ou un manuel sérieux.', 'Confondre le nom d\'un auteur et une théorie.', 'Dessiner un schéma avec quinze flèches.'],
Q: [
['Le cadre conceptuel montre…', ['Les concepts de votre étude et leurs liens', 'La biographie des auteurs', 'Le calendrier de la recherche', 'Les résultats obtenus'], 'C\'est la carte de votre étude.'],
['Qui a proposé l\'acceptation de la technologie en 1989 ?', ['Davis', 'Bourdieu', 'Sen', 'Ostrom'], 'Utilité perçue et facilité d\'usage perçue.'],
['Un indicateur est…', ['Un signe observable d\'un concept', 'Une théorie plus courte', 'Une source en ligne', 'Une opinion du chercheur'], 'Il permet de mesurer ou d\'observer.'],
['Une flèche du schéma doit correspondre à…', ['Un lien que vous allez examiner', 'Un chapitre du mémoire', 'Un auteur célèbre', 'Une page d\'annexe'], 'Chaque flèche porte une hypothèse ou une question.'],
['Combien de théories faut-il présenter ?', ['Une ou deux, vraiment utilisées', 'Au moins cinq, pour impressionner', 'Toutes celles du domaine', 'Aucune, sauf en physique'], 'Mieux vaut une théorie qui sert jusqu\'à la discussion.'],
] };

N.n7 = { et: 'C', ic: 'livre', t: 'Paraphraser, résumer et citer', min: 30, lab: 'c', obj: ['Redire une idée avec ses propres mots', 'Citer dans le texte et en fin de document', 'Relier les auteurs entre eux'],
S: [
['Trois façons d\'utiliser un auteur', `| Façon | Quand | Ce qu'il faut mettre
| Citation exacte | La formule est unique ou c'est une définition | Guillemets, auteur, année, page
| Paraphrase | L'idée compte plus que les mots | Auteur, année
| Résumé | On veut l'essentiel d'un long texte | Auteur, année
La paraphrase est la plus fréquente. Gardez les citations exactes pour les cas rares : une ou deux par page au plus.`],
['Paraphraser en quatre gestes', `- Lisez le passage deux fois.
- Fermez le document.
- Dites l'idée à voix haute, comme à un ami, puis écrivez-la.
- Rouvrez le texte et vérifiez : le sens est juste, les mots sont différents.
> Texte inventé : « La distance constitue le principal obstacle à la fréquentation régulière des centres de santé en milieu rural. »
> Mauvais : « La distance est le principal frein à la fréquentation régulière des centres de santé en zone rurale (Auteur, 2020). » Trois mots changés : c'est encore du plagiat.
> Bon : « Selon Auteur (2020), les habitants des campagnes consultent moins souvent surtout parce que les centres sont loin. »`],
['Citer dans le texte, style APA', `- Un auteur : (Fortin, 2016) ou Fortin (2016).
- Deux auteurs : (Bourdieu et Passeron, 1970).
- Trois auteurs ou plus : (Parasuraman et al., 1988).
- Citation exacte : (Fortin, 2016, p. 45).
- Un organisme : (Banque mondiale, 2026).
- Sans date : (Auteur, s. d.).
- Auteur lu dans un autre texte : (Rogers, 1962, cité dans Auteur, 2015). À éviter : cherchez l'original.`],
['La liste des références', `Chaque auteur cité dans le texte est dans la liste. Chaque entrée de la liste est citée dans le texte.
> Article : Davis, F. D. (1989). Perceived usefulness, perceived ease of use, and user acceptance of information technology. *MIS Quarterly, 13*(3), 319-340.
> Livre : Ostrom, E. (1990). *Governing the commons: The evolution of institutions for collective action*. Cambridge University Press.
L'outil de citation du laboratoire prépare ces lignes. Relisez toujours : les données récupérées automatiquement contiennent parfois des erreurs.`],
['Faire parler les auteurs ensemble', `Un paragraphe de revue réunit plusieurs auteurs autour d'une idée.
- Accord : « Comme A (2015), B (2019) observe que… »
- Désaccord : « À l'inverse, C (2020) ne trouve aucun lien… »
- Nuance : « Cette différence peut venir du terrain : A étudie des villes, C des villages. »
Le verbe compte aussi. « Montre » suppose une preuve. « Affirme » ou « soutient » signale un avis. « Suggère » marque la prudence.`],
],
X: [
{ q: 'Paraphrasez cette phrase inventée d\'un auteur nommé Pierre, en 2021 : « Les petites commerçantes privilégient l\'épargne collective parce que les banques exigent des documents qu\'elles ne possèdent pas. »', g: ['Aucun groupe de quatre mots repris tel quel', 'Le lien de cause est gardé', '(Pierre, 2021) est présent'], c: `« D'après Pierre (2021), faute de papiers demandés par les banques, beaucoup de vendeuses mettent leur argent en commun. »` },
{ q: 'Trouvez l\'erreur dans chaque appel : a) (Paul Jean, 2019) b) (Louis, Marc, Anne et Joseph, 2020) c) « L\'eau est un droit » (Luc, 2018).', g: ['Prénom', 'Nombre d\'auteurs', 'Page'], c: `a) Le nom seul : (Jean, 2019). b) Trois auteurs ou plus : (Louis et al., 2020). c) Une citation exacte demande la page : (Luc, 2018, p. 12).` },
],
E: ['Changer quelques mots et croire que c\'est une paraphrase.', 'Mettre la source à la fin d\'un paragraphe de quinze lignes : on ne sait plus ce qui vient de l\'auteur.', 'Citer un texte que l\'on n\'a pas ouvert.', 'Écrire « certains auteurs disent » sans aucun nom.'],
Q: [
['Une paraphrase demande…', ['L\'auteur et l\'année, même sans guillemets', 'Rien, puisque les mots ont changé', 'Seulement des guillemets', 'L\'accord écrit de l\'auteur'], 'L\'idée appartient toujours à l\'auteur.'],
['En APA, trois auteurs s\'écrivent dans le texte…', ['(Nom et al., 2020)', '(Nom, Nom et Nom, 2020)', '(Nom & co, 2020)', '(Tous, 2020)'], 'Dès trois auteurs : le premier, puis « et al. ».'],
['« C (2020) suggère que… » signifie que l\'auteur est…', ['Prudent', 'Certain', 'En colère', 'Hors sujet'], 'Le verbe marque la force de la preuve.'],
['La citation exacte est utile pour…', ['Une définition ou une formule unique', 'Chaque phrase d\'un auteur', 'Remplir une page vide', 'Éviter de mettre la source'], 'Le reste du temps, on paraphrase.'],
['Une source est dans la liste mais jamais dans le texte. Il faut…', ['La citer là où elle sert ou la retirer', 'La laisser pour montrer ses lectures', 'La mettre en gras dans la liste', 'La placer en annexe'], 'Le texte et la liste doivent se correspondre.'],
] };

N.n27 = { et: 'C', ic: 'livre', t: 'Utiliser l\'intelligence artificielle avec honnêteté', min: 20, lab: 'cr', obj: ['Savoir ce qu\'un assistant peut et ne peut pas faire', 'Vérifier chaque réponse', 'Dire comment on l\'a utilisé'],
S: [
['Ce que fait un assistant', `Un assistant comme ChatGPT, Gemini ou Claude produit un texte probable à partir de votre demande. Il écrit bien. Il peut aussi se tromper avec assurance, et inventer une référence qui n'existe pas.
Retenez une règle : l'assistant propose, vous vérifiez, vous décidez, vous signez.`],
['Usages utiles et usages interdits', `| Utile | À éviter
| Trouver des synonymes pour une équation | Lui demander d'écrire un chapitre
| Expliquer un mot difficile | Copier une référence sans l'ouvrir
| Poser des questions sur votre plan | Lui faire inventer des données ou des entretiens
| Repérer une phrase trop longue | Lui confier des noms ou des données de participants
| Vous interroger comme un jury | Présenter son texte comme le vôtre`],
['Vérifier une référence en deux minutes', `- Cherchez le titre exact, entre guillemets, dans Google Scholar ou sur le site de la revue.
- Ouvrez le DOI sur doi.org.
- Comparez l'auteur, l'année et la revue.
- Lisez au moins le résumé : dit-il vraiment ce que l'on affirme ?
Si une étape échoue, la référence ne va pas dans le mémoire.`],
['Protéger les personnes', `Ne collez jamais dans un outil en ligne un entretien avec un nom, un numéro de téléphone, une adresse ou une information de santé. Vous avez promis la confidentialité. Remplacez d'abord les noms par des codes, et demandez l'accord de votre directeur.`],
['Déclarer l\'usage', `Suivez les règles de votre université. Sans règle écrite, une phrase simple dans la méthodologie suffit :
> « Un assistant d'intelligence artificielle (nom, version, mois) a servi à chercher des synonymes et à signaler des phrases longues. Les idées, les analyses et les références ont été produites et vérifiées par l'auteur. »`],
],
X: [
{ q: 'Demandez à un assistant cinq références sur votre sujet, puis vérifiez-les une par une. Notez combien existent vraiment.', g: ['Chaque titre a été cherché entre guillemets', 'Chaque DOI a été ouvert', 'Les fausses références sont écartées'], c: `Il n'y a pas de bon résultat à atteindre. Souvent, une partie des références est fausse ou contient un auteur ou une année inexacts. Vous savez maintenant pourquoi on vérifie tout.` },
{ q: 'Réécrivez cette demande pour qu\'elle vous fasse progresser : « Écris-moi une problématique sur le chômage. »', g: ['Vous donnez votre propre texte', 'Vous demandez des questions ou des remarques, pas un texte fini'], c: `« Voici ma problématique [votre texte]. Pose-moi cinq questions qu'un jury pourrait poser. Ne la réécris pas. »` },
],
E: ['Croire une réponse parce qu\'elle est bien écrite.', 'Coller des entretiens complets dans un service en ligne.', 'Cacher l\'usage de l\'outil alors que l\'université demande de le déclarer.'],
Q: [
['Un assistant donne une référence parfaite en apparence. Vous…', ['Cherchez le titre et ouvrez le DOI', 'La copiez, car le format est bon', 'Lui demandez s\'il est sûr', 'La mettez en annexe'], 'Seule la source elle-même prouve que le texte existe.'],
['Quel usage vous aide à apprendre ?', ['Lui demander des questions sur votre texte', 'Lui faire écrire la discussion', 'Lui faire inventer des réponses d\'enquête', 'Lui faire choisir votre conclusion'], 'Vous gardez le travail de pensée.'],
['Avant d\'utiliser un outil en ligne sur un entretien, il faut…', ['Retirer tout ce qui identifie la personne et avoir l\'accord', 'Traduire l\'entretien en anglais', 'Le mettre en majuscules', 'Rien de particulier'], 'La confidentialité promise s\'applique aussi aux outils.'],
['Qui est responsable d\'une erreur dans le mémoire ?', ['L\'étudiant qui signe', 'L\'assistant utilisé', 'Le moteur de recherche', 'L\'imprimeur'], 'Vous signez, donc vous vérifiez.'],
['Des données inventées par un outil et présentées comme réelles, c\'est…', ['Une fraude', 'Une simulation acceptable', 'Un gain de temps permis', 'Une hypothèse'], 'Des données simulées doivent toujours être annoncées comme telles.'],
] };
N.n8 = { et: 'D', ic: 'methode', t: 'Choisir son plan de recherche', min: 30, lab: 'pl', obj: ['Connaître les grands plans', 'Associer un plan à une question', 'Savoir quand on peut parler de cause'],
S: [
['Le plan, c\'est l\'architecture', `Le plan dit qui l'on observe, quand et combien de fois. Il décide de ce que vous pourrez conclure. Aucun calcul ne répare un mauvais plan.`],
['Les plans les plus utiles', `| Plan | Ce que l'on fait | Bon pour | Limite
| Transversal | Une photo à un moment donné | Décrire, chercher des liens | On ne sait pas ce qui vient d'abord
| Cas-témoins | Comparer des malades et des non-malades, puis regarder le passé | Phénomènes rares | La mémoire trompe
| Cohorte | Suivre des personnes dans le temps | Voir ce qui arrive après | Long et coûteux
| Avant-après | Mesurer, agir, mesurer de nouveau | Évaluer une action | Autre chose a pu changer
| Essai avec tirage au sort | Le hasard décide qui reçoit l'action | Montrer un effet | Éthique et moyens
| Étude de cas | Examiner un lieu ou une organisation en profondeur | Comprendre comment et pourquoi | Ne représente pas tous les cas
| Mixte | Chiffres et paroles | Mesurer puis expliquer | Demande deux compétences`],
['Lien ou cause ?', `Deux choses peuvent varier ensemble sans que l'une cause l'autre. Pour parler de cause, il faut trois conditions :
- un lien entre les deux ;
- la cause vient avant l'effet ;
- aucune autre explication ne suffit.
> Les quartiers qui ont le plus de pompiers ont le plus d'incendies. Les pompiers ne causent pas les incendies : la taille du quartier explique les deux.
Avec une enquête transversale, écrivez « est lié à » ou « est associé à ». N'écrivez pas « provoque ».`],
['Mesurer un risque', `Dans une cohorte, on compare deux risques. C'est le **risque relatif**.
> 100 personnes boivent l'eau de la rivière : 30 tombent malades. 100 boivent l'eau traitée : 15 tombent malades. Risque relatif = 0,30 / 0,15 = 2. Le risque est deux fois plus élevé.
Dans une étude cas-témoins, on ne connaît pas le risque réel. On calcule un **rapport de cotes** (odds ratio) : on multiplie en croix le tableau à quatre cases.`],
],
X: [
{ q: 'Cas-témoins, données inventées. Malades : 40 exposés, 60 non exposés. Non-malades : 20 exposés, 80 non exposés. Calculez le rapport de cotes (deux décimales).', r: 2.67, tol: 0.02, c: `(40 × 80) / (60 × 20) = 3 200 / 1 200 = 2,67. La cote d'exposition est 2,67 fois plus élevée chez les malades.` },
{ q: 'Quel plan pour chaque question ? a) Quelle part des lycéens de la commune travaille après l\'école ? b) Comment une coopérative a-t-elle survécu à trois crises ? c) Une formation améliore-t-elle les notes ?', g: ['a) une photo à un moment donné', 'b) un cas examiné en profondeur', 'c) une comparaison avant et après, avec un groupe témoin'], c: `a) Transversal. b) Étude de cas. c) Avant-après avec groupe témoin, ou essai avec tirage au sort si c'est possible et juste. Sans groupe témoin, on ne sait pas si les notes auraient monté toutes seules.` },
],
E: ['Écrire « impact de » dans le titre avec une simple enquête transversale.', 'Choisir le plan après avoir recueilli les données.', 'Oublier le groupe de comparaison dans une évaluation.'],
Q: [
['Une enquête faite une seule fois en avril est…', ['Transversale', 'Une cohorte', 'Un essai', 'Une étude cas-témoins'], 'C\'est une photo à un moment donné.'],
['Avec cette enquête, on peut écrire que X…', ['Est associé à Y', 'Provoque Y', 'Est la cause unique de Y', 'Empêche toujours Y'], 'On ne sait pas ce qui vient en premier.'],
['À quoi sert le groupe témoin ?', ['À savoir ce qui serait arrivé sans l\'action', 'À remplacer les absents', 'À vérifier le travail des enquêteurs', 'À doubler l\'échantillon'], 'Il montre l\'évolution sans l\'action.'],
['Risque de 20 % chez les exposés et de 5 % chez les autres. Le risque relatif vaut…', ['4', '15', '0,25', '25'], '0,20 / 0,05 = 4.'],
['Pour comprendre comment une école rurale s\'organise, on choisit…', ['Une étude de cas', 'Un essai avec tirage au sort', 'Une étude cas-témoins', 'Un sondage national'], 'Elle répond à « comment » en profondeur.'],
] };

N.n9 = { et: 'D', ic: 'groupe', t: 'Calculer la taille de l\'échantillon', min: 35, lab: 's', obj: ['Appliquer la formule pour une proportion', 'Corriger pour une petite population', 'Répartir l\'échantillon entre les groupes'],
S: [
['Trois choix avant de calculer', `- **La confiance** : 95 % en général. Le nombre associé est 1,96.
- **La marge d'erreur** : souvent 5 points. Plus elle est petite, plus il faut de monde.
- **La proportion attendue** : si on ne la connaît pas, on prend 50 %. C'est le cas le plus exigeant.`],
['La formule', `n = 1,96² × p × (1 − p) / e²
> p = 0,5 et e = 0,05. On calcule : 1,96² = 3,8416. Puis 3,8416 × 0,25 = 0,9604. Puis 0,9604 / 0,0025 = 384,16. On arrondit toujours vers le haut : **385 personnes**.
Pour une marge de 3 points, il faut 1 068 personnes. Pour 10 points, 97 suffisent.`],
['Petite population : on corrige', `Quand la population est petite, on peut interroger moins de personnes.
n corrigé = n / (1 + (n − 1) / N)
> Population de 6 000 ménages : 384,16 / (1 + 383,16 / 6 000) = 361,1. Il faut **362 ménages**.`],
['Prévoir les absents', `Certaines personnes refusent ou sont absentes. Divisez par le taux de réponse attendu.
> Vous attendez 85 % de réponses : 362 / 0,85 = 425,9. Vous tirez **426 ménages** au sort.`],
['Répartir entre les groupes', `L'allocation proportionnelle respecte le poids de chaque groupe.
| Zone | Ménages | Part | Échantillon de 362
| Ville | 1 800 | 30 % | 109
| Campagne | 4 200 | 70 % | 253
| Total | 6 000 | 100 % | 362
En recherche qualitative, il n'y a pas de formule. On s'arrête quand les nouveaux entretiens n'apportent plus d'idée nouvelle : c'est la saturation. Beaucoup d'études s'arrêtent entre 12 et 20 entretiens pour un groupe assez homogène. Expliquez votre arrêt.`],
],
X: [
{ q: 'Vous voulez une marge d\'erreur de 6 points, confiance 95 %, p = 50 %. Combien de personnes ? (arrondir vers le haut)', r: 267, tol: 0, c: `0,9604 / 0,06² = 0,9604 / 0,0036 = 266,8. On arrondit vers le haut : 267.` },
{ q: 'Votre population est une école de 800 élèves. Avec n = 384,16 au départ, combien d\'élèves après correction ? (arrondir vers le haut)', r: 260, tol: 0, c: `384,16 / (1 + 383,16 / 800) = 384,16 / 1,47895 = 259,75. On prend 260 élèves.` },
{ q: 'Vous avez besoin de 260 réponses et vous attendez 80 % de participation. Combien d\'élèves faut-il inviter ?', r: 325, tol: 0, c: `260 / 0,80 = 325 élèves à inviter.` },
],
E: ['Prendre « 10 % de la population » sans calcul. Cette règle n\'a pas de base statistique.', 'Arrondir vers le bas.', 'Oublier les absents et finir avec un échantillon trop petit.', 'Croire qu\'un grand échantillon mal choisi vaut mieux qu\'un petit bien tiré au sort.'],
Q: [
['Pourquoi prendre p = 50 % quand on ne sait pas ?', ['C\'est le cas qui demande le plus de monde', 'C\'est la moyenne nationale', 'C\'est imposé par la loi', 'C\'est plus facile à écrire'], 'p × (1 − p) est le plus grand à 0,5 : on est donc prudent.'],
['Pour diviser la marge d\'erreur par deux, il faut environ…', ['Quatre fois plus de personnes', 'Deux fois plus de personnes', 'Deux fois moins de personnes', 'Le même nombre de personnes'], 'La marge est au carré dans la formule.'],
['Le calcul donne 384,16. Vous retenez…', ['385', '384', '380', '400 obligatoirement'], 'On arrondit toujours vers le haut.'],
['La saturation signifie que…', ['Les nouveaux entretiens n\'apportent plus d\'idée nouvelle', 'Le chercheur est fatigué', 'Le questionnaire est trop long', 'Tous les habitants ont répondu'], 'C\'est la règle d\'arrêt en qualitatif.'],
['Allocation proportionnelle : un groupe forme 40 % de la population. Dans un échantillon de 300, il compte…', ['120 personnes', '40 personnes', '150 personnes', '300 personnes'], '300 × 0,40 = 120.'],
] };

N.n10 = { et: 'D', ic: 'outil', t: 'Construire un bon questionnaire', min: 30, lab: 'qb', obj: ['Partir des indicateurs', 'Écrire des questions neutres', 'Tester et mesurer la fiabilité'],
S: [
['De l\'indicateur à la question', `N'écrivez pas les questions au hasard. Reprenez votre tableau de cohérence. Chaque indicateur donne une question. Une question sans indicateur sort du questionnaire.
Visez quinze minutes au plus, soit environ 25 à 30 questions courtes.`],
['Écrire une bonne question', `| Problème | Mauvaise version | Meilleure version
| Deux questions en une | Êtes-vous satisfait du prix et de la qualité ? | Deux questions séparées
| Question orientée | Ne pensez-vous pas que l'eau est trop chère ? | Que pensez-vous du prix de l'eau ? (très bas à très élevé)
| Mot vague | Allez-vous souvent au marché ? | Combien de fois êtes-vous allé au marché ces 7 derniers jours ?
| Mot difficile | Quel est votre niveau de littératie ? | Pouvez-vous lire cette phrase ?
| Mémoire trop longue | Combien avez-vous dépensé cette année ? | Combien avez-vous dépensé hier ?`],
['Les réponses proposées', `- Elles couvrent tous les cas : prévoyez « autre » et « ne sait pas ».
- Elles ne se chevauchent pas : 18 à 24, 25 à 34, et non 18 à 25, 25 à 35.
- Une échelle d'accord a souvent cinq niveaux, du désaccord total à l'accord total (échelle de Likert, 1932).
En créole ou en français ? Écrivez dans la langue des personnes. Faites traduire, puis faites retraduire par une autre personne pour vérifier le sens.`],
['L\'ordre', `- Accueil : qui vous êtes, le but, la durée, l'anonymat, le droit de refuser.
- Questions faciles au début.
- Cœur du sujet au milieu.
- Questions sensibles (revenu, santé) vers la fin.
- Merci.`],
['Tester', `Essayez le questionnaire sur 10 à 20 personnes qui ressemblent à votre public, mais qui ne seront pas dans l'enquête. Notez la durée, les mots mal compris, les questions sautées.
Si plusieurs questions mesurent la même idée, calculez l'**alpha de Cronbach**. À partir de 0,70, on juge souvent que l'ensemble tient bien. Très au-dessus de 0,95, des questions se répètent.`],
],
X: [
{ q: 'Corrigez : « Êtes-vous d\'accord que les professeurs compétents et ponctuels méritent un meilleur salaire ? »', g: ['Une seule idée par question', 'Aucune réponse suggérée'], c: `Trois idées sont mélangées : compétence, ponctualité, salaire. Écrivez par exemple : « Le salaire actuel des professeurs de votre école vous paraît : trop bas, correct, trop élevé, ne sait pas. »` },
{ q: 'Un questionnaire de 28 questions prend 30 secondes par question, plus 3 minutes d\'accueil. Combien de minutes dure-t-il ?', r: 17, tol: 0, c: `28 × 0,5 = 14 minutes, plus 3 = 17 minutes. C'est un peu long : retirez les questions sans indicateur.` },
],
E: ['Demander l\'âge en tranches quand on pourrait demander l\'âge exact.', 'Imprimer 400 copies avant le test.', 'Mettre le revenu en première question.', 'Garder une question « parce qu\'elle est intéressante ».'],
Q: [
['Le problème de « Aimez-vous le goût et l\'odeur de l\'eau ? » est…', ['Deux questions en une seule', 'Un mot trop difficile', 'Une question trop sensible', 'Une réponse trop longue'], 'On peut aimer le goût et pas l\'odeur.'],
['Quelles tranches d\'âge sont correctes ?', ['18 à 24, 25 à 34, 35 et plus', '18 à 25, 25 à 35, 35 et plus', '18 à 30, 25 à 40, 40 et plus', 'Jeune, adulte, âgé'], 'Elles ne se chevauchent pas et couvrent tout.'],
['Où placer la question sur le revenu ?', ['Vers la fin', 'En premier', 'Dans le titre', 'Juste après l\'accueil'], 'La confiance s\'installe d\'abord.'],
['Un alpha de Cronbach de 0,82 indique…', ['Une bonne cohérence entre les questions', 'Que 82 % des gens sont d\'accord', 'Que le test est raté', 'Un échantillon de 82 personnes'], 'Le seuil habituel est 0,70.'],
['Le test du questionnaire se fait sur…', ['Des personnes semblables, hors de l\'échantillon', 'Les personnes déjà tirées au sort', 'Le directeur de recherche seulement', 'La famille de l\'étudiant'], 'Elles ne doivent pas répondre deux fois.'],
] };

N.n11 = { et: 'D', ic: 'groupe', t: 'Mener un entretien et un groupe de discussion', min: 30, lab: 'ig', obj: ['Préparer un guide', 'Relancer sans influencer', 'Choisir entre entretien et groupe'],
S: [
['Trois sortes d\'entretien', `- **Directif** : les mêmes questions pour tous. Proche du questionnaire.
- **Semi-directif** : des thèmes et des relances. Le plus utilisé en mémoire.
- **Libre** : un seul grand thème. Pour explorer.`],
['Le guide d\'entretien', `Quatre ou cinq thèmes suffisent pour une heure. Pour chaque thème, une question large et deux ou trois relances.
| Thème | Question large | Relances
| Parcours de l'eau | Racontez-moi comment vous trouvez l'eau, un jour ordinaire. | Qui y va ? À quelle heure ? Et quand il pleut ?
| Réunions | Que se passe-t-il pendant une réunion du comité ? | Qui parle ? Et vous ?
| Non-participation | Racontez-moi une fois où vous n'y êtes pas allé. | Qu'aurait-il fallu ?
Commencez les questions par « Racontez-moi », « Comment », « Que se passe-t-il quand ». Évitez « Pourquoi » au début : la personne peut se sentir jugée.`],
['Relancer sans souffler la réponse', `- Le silence : attendez cinq secondes.
- L'écho : « …difficile ? »
- L'exemple : « Pouvez-vous me donner un exemple ? »
- Le résumé : « Si je comprends bien, … C'est cela ? »
! À éviter : « Donc vous n'avez pas confiance dans le comité, n'est-ce pas ? » Vous venez de donner la réponse.`],
['Le groupe de discussion', `Six à dix personnes parlent ensemble, avec un animateur et une personne qui note. On observe les accords, les désaccords et les mots communs.
| Choisir l'entretien | Choisir le groupe
| Sujet intime ou risqué | Sujet de la vie commune
| Histoire personnelle | Normes et opinions partagées
| Rapports de pouvoir dans le groupe | Personnes qui se sentent égales
Ne mettez pas un chef et ses employés dans le même groupe. Séparez parfois femmes et hommes pour que chacun parle.`],
['Le jour même', `Vérifiez la batterie. Demandez l'accord avant d'enregistrer. Choisissez un lieu calme. Notez les gestes et l'ambiance. Le soir, écrivez une demi-page : ce qui m'a étonné, ce que je demanderai au suivant. Sauvegardez le fichier à deux endroits.`],
],
X: [
{ q: 'Transformez ces questions fermées en questions ouvertes : a) « Êtes-vous satisfait de l\'école ? » b) « Le comité est-il corrompu ? »', g: ['On ne peut pas répondre par oui ou non', 'Aucun jugement dans la question'], c: `a) « Racontez-moi la dernière année de votre enfant à l'école. » b) « Comment le comité décide-t-il de l'usage de l'argent ? » La personne parlera de corruption si elle le souhaite.` },
{ q: 'Un entretien de 50 minutes demande environ 5 heures de transcription. Pour 14 entretiens, combien d\'heures faut-il prévoir ?', r: 70, tol: 0, c: `14 × 5 = 70 heures, soit presque deux semaines de travail à temps plein. Mettez-les dans votre calendrier dès maintenant.` },
],
E: ['Parler plus que la personne interrogée.', 'Lire le guide comme un questionnaire.', 'Couper un silence trop vite.', 'Attendre la fin de tous les entretiens pour commencer à transcrire.'],
Q: [
['La meilleure question d\'ouverture est…', ['Racontez-moi une journée ordinaire', 'Êtes-vous heureux ici ?', 'Pourquoi refusez-vous de participer ?', 'Le service est mauvais, n\'est-ce pas ?'], 'Elle est ouverte, simple et sans jugement.'],
['La personne se tait. Que faire ?', ['Attendre quelques secondes', 'Donner une réponse possible', 'Passer au thème suivant', 'Arrêter l\'enregistrement'], 'Le silence laisse le temps de réfléchir.'],
['Pour parler de violences subies, on choisit…', ['Un entretien individuel, dans un lieu sûr', 'Un groupe de dix personnes', 'Un questionnaire collé au mur', 'Une réunion publique'], 'Le sujet est intime et peut être dangereux.'],
['Un groupe de discussion réunit en général…', ['Six à dix personnes', 'Deux personnes', 'Trente personnes', 'Toute la commune'], 'Chacun doit pouvoir parler.'],
['Quand commencer la transcription ?', ['Après les premiers entretiens', 'Après la soutenance', 'Quand tout est fini', 'Avant le premier entretien'], 'Les premiers textes améliorent la suite.'],
] };

N.n12 = { et: 'D', ic: 'mentor', t: 'Protéger les personnes et les données', min: 25, lab: 'ac', obj: ['Obtenir un vrai consentement', 'Rendre les données anonymes', 'Savoir quand demander une autorisation'],
S: [
['Trois principes', `- **Respecter** : la personne choisit librement, et peut arrêter quand elle veut.
- **Ne pas nuire** : l'étude ne la met pas en danger, ni physiquement, ni devant ses voisins ou son employeur.
- **Être juste** : on ne fait pas toujours porter l'effort aux mêmes personnes, souvent les plus pauvres.`],
['Le consentement éclairé', `La personne doit comprendre avant de dire oui. La feuille d'information dit, en mots simples et dans sa langue :
- qui fait la recherche et pourquoi ;
- ce qu'on lui demande et combien de temps ;
- les risques et les bénéfices, même s'ils sont faibles ;
- qu'elle peut refuser ou arrêter, sans conséquence ;
- comment ses réponses sont protégées ;
- qui appeler en cas de question.
Si la personne ne lit pas, on lit à voix haute devant un témoin. Un accord oral enregistré peut convenir : demandez à votre université.`],
['Anonyme ou codé ?', `| Situation | Mot juste
| Personne, même vous, ne peut retrouver qui a répondu | Anonyme
| Un code remplace le nom, et une liste garde le lien | Codé (pseudonyme)
Gardez la liste des codes dans un autre fichier, avec un mot de passe. Détruisez-la à la date annoncée.
! Un nom retiré ne suffit pas toujours. « La seule infirmière du dispensaire de X, 58 ans » est reconnaissable. Écrivez « une soignante ».`],
['Les autorisations', `Pour une étude en santé avec des personnes, un comité d'éthique doit donner son avis avant le terrain. En Haïti, il existe un Comité national de bioéthique, et des universités ou des hôpitaux ont leur propre comité. Demandez aussi l'accord du lieu : école, hôpital, mairie, association.
Pour des mineurs, il faut l'accord du parent ou du tuteur, et celui de l'enfant.
Demandez tôt. Une réponse peut prendre plusieurs semaines.`],
],
X: [
{ q: 'Écrivez en cinq phrases le texte que vous lirez avant un entretien.', g: ['But et durée', 'Droit de refuser et d\'arrêter', 'Protection des réponses', 'Demande d\'accord pour enregistrer'], c: `« Bonjour, je suis étudiant(e) à [université]. Je prépare un travail sur [thème]. Nous parlerons environ 45 minutes. Vous pouvez refuser une question ou arrêter à tout moment. Votre nom ne sera écrit nulle part. M'autorisez-vous à enregistrer notre conversation ? »` },
{ q: 'Rendez cette phrase non reconnaissable : « Mme Rose, directrice de l\'unique lycée de Bellevue depuis 1998, dit qu\'elle paie elle-même les craies. »', g: ['Le nom disparaît', 'Le lieu et la fonction ne suffisent plus à la reconnaître', 'L\'idée reste'], c: `« Une responsable d'établissement explique payer elle-même du matériel de classe. » L'idée importante reste. (Personne inventée.)` },
],
E: ['Faire signer sans expliquer.', 'Promettre l\'anonymat alors que l\'on garde les numéros de téléphone.', 'Publier une photo avec des visages sans accord écrit.', 'Commencer le terrain avant la réponse du comité.'],
Q: [
['Une personne veut arrêter au milieu de l\'entretien. Vous…', ['Arrêtez et la remerciez', 'Insistez pour finir le thème', 'Demandez une explication écrite', 'Continuez avec un proche'], 'Elle peut arrêter à tout moment, sans justification.'],
['Un code remplace le nom et vous gardez la liste. Les données sont…', ['Codées', 'Anonymes', 'Publiques', 'Perdues'], 'On peut encore retrouver la personne grâce à la liste.'],
['Pour interroger un élève de 14 ans, il faut l\'accord…', ['Du parent ou tuteur et de l\'élève', 'De l\'élève seulement', 'Du professeur seulement', 'De personne si c\'est anonyme'], 'Les deux accords sont nécessaires.'],
['Quel moment pour demander l\'avis du comité d\'éthique ?', ['Avant de recueillir les données', 'Après l\'analyse', 'La veille de la soutenance', 'Seulement en cas de plainte'], 'L\'avis doit venir avant le terrain.'],
['Quel détail peut identifier une personne sans son nom ?', ['Sa fonction unique dans un petit lieu', 'Le fait qu\'elle boive de l\'eau', 'Le mois de l\'enquête', 'La langue de l\'entretien'], 'Un poste unique suffit à la reconnaître.'],
] };

N.n28 = { et: 'D', ic: 'graph', t: 'Trouver des données déjà recueillies sur Haïti', min: 25, lab: 'ds', obj: ['Savoir où chercher', 'Vérifier la qualité d\'une donnée', 'Citer une base de données'],
S: [
['Pourquoi ne pas tout recueillir soi-même ?', `Des enquêtes sérieuses existent déjà. S'en servir fait gagner du temps, coûte moins et permet de comparer. C'est aussi une solution quand le terrain est dangereux.`],
['Où chercher', `| Source | Ce que l'on y trouve
| IHSI | Prix, comptes nationaux, population
| Banque de la République d'Haïti | Taux de change, crédit, transferts
| Banque mondiale | Séries longues dans tous les domaines
| Enquêtes EDS (programme DHS) | Santé, fécondité, nutrition, conditions de vie
| Humanitarian Data Exchange (HDX) | Déplacements, sécurité alimentaire, cartes
| FAO, OMS, UNICEF, OIT | Agriculture, santé, enfance, emploi
Sur ce site, l'Observatoire d'Haïti réunit plus de cent séries en courbes, avec un fichier CSV à télécharger pour chaque domaine.`],
['Lire la fiche avant les chiffres', `Chaque base a une notice, souvent appelée « métadonnées ». Cherchez-y :
- la définition exacte de la variable ;
- l'année de la collecte, pas seulement celle de la publication ;
- la méthode : comptage, enquête ou estimation par modèle ;
- la zone couverte ;
- les données manquantes et les changements de méthode.
> « Chômage, estimation modélisée » ne veut pas dire que quelqu'un a compté les chômeurs cette année-là. Un modèle a calculé une valeur probable. Dites-le.`],
['Citer la donnée', `> Banque mondiale. (2026). *Inflation, prix à la consommation (% annuel), Haïti* [jeu de données]. Indicateurs du développement dans le monde. Consulté le 30 décembre 2026.
Notez toujours la date de consultation : les séries sont corrigées avec le temps.`],
],
X: [
{ q: 'Ouvrez l\'Observatoire d\'Haïti, choisissez un domaine et une courbe. Écrivez trois phrases : ce que l\'on voit, une cause possible, une limite.', g: ['Deux valeurs avec leurs années', 'Le mot « peut » ou « pourrait » pour la cause', 'La source est citée'], c: `Modèle : « Entre [année] et [année], [indicateur] passe de [x] à [y] (source, année). Cette évolution pourrait être liée à… Cette série est une estimation : elle ne remplace pas une enquête. »` },
{ q: 'Un indice des prix passe de 125 à 150 en un an. De combien de pour cent les prix ont-ils augmenté ?', r: 20, tol: 0, c: `(150 − 125) / 125 = 0,20, soit 20 %. Attention : l'écart est de 25 points d'indice, mais la hausse est de 20 %.` },
],
E: ['Mélanger deux séries qui n\'ont pas la même définition.', 'Prendre l\'année du rapport pour l\'année des données.', 'Relier d\'un trait deux enquêtes éloignées de dix ans comme si l\'on connaissait les années entre les deux.'],
Q: [
['Les « métadonnées » décrivent…', ['Comment et quand les données ont été produites', 'Les résultats de votre mémoire', 'Les données les plus récentes', 'Les personnes interrogées par leur nom'], 'On les lit avant les chiffres.'],
['Une valeur « estimée par modèle » est…', ['Un calcul probable, à présenter comme tel', 'Un comptage exact', 'Une erreur de saisie', 'Une donnée interdite'], 'Il faut le dire au lecteur.'],
['Un taux passe de 10 % à 15 %. La hausse est de…', ['5 points, soit 50 %', '5 %, soit 5 points', '50 points', '15 %'], 'On distingue les points et les pourcentages : 5 / 10 = 50 %.'],
['Où trouver l\'inflation mensuelle d\'Haïti à la source ?', ['À l\'IHSI', 'À l\'OMS', 'Dans PubMed', 'Dans un journal étranger'], 'L\'IHSI calcule l\'indice des prix.'],
['Pourquoi noter la date de consultation ?', ['Les séries peuvent être corrigées ensuite', 'Pour montrer ses heures de travail', 'Le site l\'exige toujours', 'Pour connaître l\'âge du chercheur'], 'Le chiffre peut changer après votre visite.'],
] };
const JEU = 'Fichier d\'entraînement : [eau-385-menages.csv](data/exercice-eau-385-menages.csv). Ces 385 ménages sont inventés pour apprendre.';
N.n13 = { et: 'E', ic: 'graph', t: 'Préparer un fichier de données propre', min: 30, lab: 'st', obj: ['Ranger les données dans un tableau', 'Écrire un dictionnaire des variables', 'Repérer et traiter les erreurs'],
S: [
['La règle du tableau', `Une ligne = une personne (ou un ménage). Une colonne = une variable. Une case = une seule information.
| menage | milieu | participe | acces_base | temps_min
| 1 | rural | non | non | 25
| 2 | ville | oui | oui | 44
| 3 | rural | non | oui | 28
Pas de case fusionnée, pas de couleur pour coder une information, pas de total au milieu du tableau.`],
['Le dictionnaire des variables', `C'est une petite table qui explique chaque colonne. Sans elle, vous oublierez vos codes en deux mois.
| Colonne | Sens | Valeurs
| milieu | Lieu d'habitation | ville, rural
| participe | A suivi au moins une réunion d'eau en 12 mois | oui, non
| acces_base | Service d'eau de base | oui, non
| temps_min | Temps pour aller chercher l'eau et revenir | minutes
| satisfaction | Avis sur le service | 1 (très mauvais) à 5 (très bon)`],
['Chercher les erreurs', `Avant toute analyse, posez quatre questions au fichier :
- **Doublons** : le même numéro apparaît-il deux fois ?
- **Valeurs impossibles** : un âge de 240 ans, une satisfaction de 7 sur 5 ?
- **Contradictions** : un ménage sans enfant avec trois élèves ?
- **Écritures différentes** : « oui », « Oui », « OUI » sont trois valeurs pour l'ordinateur.
Pour chaque erreur, revenez au questionnaire papier. Si vous ne pouvez pas corriger, laissez la case vide. N'inventez jamais.`],
['Les données manquantes', `Une case vide n'est pas un zéro. « Zéro gourde » et « n'a pas répondu » sont deux choses différentes.
Comptez les vides par colonne. Sous 5 %, on les signale et on continue. Au-delà, cherchez pourquoi : une question gênante ? un enquêteur pressé ? Dites-le dans le mémoire.
Gardez toujours le fichier d'origine sans y toucher. Travaillez sur une copie, et notez chaque changement dans un journal.`],
],
X: [
{ q: 'Trouvez quatre problèmes dans ces lignes : (1 ; Rural ; oui ; 25) (2 ; ville ; OUI ; -5) (2 ; ville ; oui ; 30) (4 ; rural ; ; 1500).', g: ['Une majuscule', 'Un doublon', 'Deux valeurs impossibles ou étonnantes', 'Un vide'], c: `« Rural » et « rural », « OUI » et « oui » s'écrivent différemment. Le numéro 2 est présent deux fois. −5 minutes est impossible. 1 500 minutes, soit 25 heures, est à vérifier. Il manque une réponse à la ligne 4.` },
{ q: 'Dans une colonne de 385 cases, 27 sont vides. Quel pourcentage de données manque ? (une décimale)', r: 7.0, tol: 0.06, c: `27 / 385 = 0,0701, soit 7,0 %. C'est plus que 5 % : cherchez l'explication et signalez-la.` },
{ q: 'Ouvrez le fichier d\'entraînement dans le laboratoire. Combien de ménages participent aux réunions ?', r: 160, tol: 0, c: `160 ménages participent et 225 ne participent pas : 160 + 225 = 385. ` + JEU },
],
E: ['Corriger directement le fichier d\'origine.', 'Remplacer les vides par des zéros.', 'Écrire « 25 min » dans une colonne de nombres : le logiciel lit alors du texte.', 'Garder des colonnes nommées « Q1 », « Q2 » sans dictionnaire.'],
Q: [
['Dans un bon tableau, une ligne représente…', ['Une personne ou un ménage', 'Une question', 'Un village entier', 'Un enquêteur'], 'Une ligne par unité observée.'],
['Une personne n\'a pas donné son revenu. Vous mettez…', ['Une case vide', 'Zéro', 'La moyenne, sans le dire', 'Un nombre au hasard'], 'Le vide dit « on ne sait pas ».'],
['Le dictionnaire des variables sert à…', ['Expliquer chaque colonne et ses codes', 'Traduire le mémoire', 'Donner la définition des théories', 'Corriger l\'orthographe'], 'Un autre lecteur peut alors comprendre le fichier.'],
['Vous trouvez un âge de 240 ans. D\'abord, vous…', ['Revenez au questionnaire d\'origine', 'Supprimez la personne', 'Écrivez 24', 'Laissez la valeur'], 'On vérifie avant de changer.'],
['Pourquoi garder le fichier d\'origine intact ?', ['Pour pouvoir revenir en arrière et prouver ses changements', 'Parce qu\'il est plus joli', 'Pour gagner de la place', 'Pour l\'envoyer aux participants'], 'C\'est votre preuve.'],
] };

N.n14 = { et: 'E', ic: 'graph', t: 'Décrire : moyenne, médiane, dispersion', min: 40, lab: 'ds', obj: ['Calculer à la main les principaux résumés', 'Choisir entre moyenne et médiane', 'Lire un écart-type'],
S: [
['Trois centres', `Prenons dix temps de marche vers l'eau, en minutes : 12, 15, 18, 20, 22, 25, 25, 30, 38, 65.
- **Moyenne** : la somme divisée par le nombre. 270 / 10 = 27,0.
- **Médiane** : la valeur du milieu quand tout est rangé. Ici, entre la 5e et la 6e : (22 + 25) / 2 = 23,5.
- **Mode** : la valeur la plus fréquente. Ici, 25.
La moyenne dépasse la médiane, car une seule valeur, 65, tire vers le haut.`],
['Quelle mesure choisir ?', `| Situation | Mesure
| Valeurs assez équilibrées | Moyenne et écart-type
| Quelques valeurs très grandes (revenu, distance) | Médiane et quartiles
| Catégories (sexe, commune) | Effectifs et pourcentages
| Échelle de 1 à 5 | Répartition en pourcentages, médiane`],
['L\'écart-type, pas à pas', `Il mesure l'éloignement habituel par rapport à la moyenne.
- On calcule l'écart de chaque valeur à 27 : −15, −12, −9, −7, −5, −2, −2, 3, 11, 38.
- On met au carré : 225, 144, 81, 49, 25, 4, 4, 9, 121, 1 444. Total : 2 106.
- On divise par n − 1, soit 9 : 2 106 / 9 = 234. C'est la variance.
- On prend la racine carrée : 15,3 minutes. C'est l'écart-type.
> On écrit : « Le temps moyen est de 27,0 minutes (écart-type 15,3 ; n = 10). »`],
['Les quartiles', `Ils coupent les données en quatre parts. Ici Q1 = 18,5 et Q3 = 28,75. La moitié centrale des personnes marche donc entre 18,5 et 28,75 minutes. L'écart entre les deux, 10,25, s'appelle l'écart interquartile.
Les logiciels calculent parfois les quartiles de façon un peu différente. Un petit écart entre deux outils est normal.`],
],
X: [
{ q: 'Notes de six étudiants : 8, 10, 11, 12, 13, 18. Calculez la moyenne.', r: 12, tol: 0, c: `8 + 10 + 11 + 12 + 13 + 18 = 72. 72 / 6 = 12.` },
{ q: 'Même série : quelle est la médiane ?', r: 11.5, tol: 0, c: `Six valeurs : on prend le milieu entre la 3e et la 4e. (11 + 12) / 2 = 11,5.` },
{ q: 'Même série : calculez l\'écart-type, avec n − 1. (une décimale)', r: 3.4, tol: 0.06, c: `Écarts : −4, −2, −1, 0, 1, 6. Carrés : 16, 4, 1, 0, 1, 36 ; total 58. 58 / 5 = 11,6. Racine : 3,41.` },
{ q: 'Avec le fichier d\'entraînement, quelle est la médiane du temps (temps_min) pour les 385 ménages ?', r: 23, tol: 0, c: `La médiane est 23 minutes, la moyenne 24,5. ` + JEU },
],
E: ['Donner la moyenne d\'un code, par exemple la moyenne des numéros de commune.', 'Donner une moyenne sans écart-type ni effectif.', 'Écrire quatre décimales. Une seule suffit presque toujours.', 'Supprimer une grande valeur seulement parce qu\'elle gêne.'],
Q: [
['Des revenus : 5, 6, 6, 7 et 90 (milliers de gourdes). Le meilleur résumé est…', ['La médiane', 'La moyenne', 'Le maximum', 'La variance'], '90 tire la moyenne à 22,8 alors que la plupart gagnent environ 6.'],
['Un écart-type de 0 signifie que…', ['Toutes les valeurs sont égales', 'La moyenne vaut zéro', 'Les données manquent', 'Le calcul est impossible'], 'Il n\'y a aucun écart à la moyenne.'],
['Pour décrire la commune d\'habitation, on utilise…', ['Des effectifs et des pourcentages', 'Une moyenne', 'Un écart-type', 'Une corrélation'], 'C\'est une variable à catégories.'],
['Q1 = 15 et Q3 = 31. La moitié centrale des ménages met…', ['Entre 15 et 31 minutes', 'Moins de 15 minutes', 'Plus de 31 minutes', 'Exactement 23 minutes'], 'Les quartiles entourent les 50 % du milieu.'],
['La moyenne est bien plus grande que la médiane. Cela indique…', ['Quelques valeurs très élevées', 'Une erreur de calcul certaine', 'Un échantillon trop petit', 'Une population jeune'], 'Les grandes valeurs tirent la moyenne vers le haut.'],
] };

N.n15 = { et: 'E', ic: 'graph', t: 'Faire des tableaux et des graphiques clairs', min: 25, lab: 'ds', obj: ['Choisir le bon graphique', 'Construire un tableau lisible', 'Commenter sans répéter'],
S: [
['Quel graphique pour quelle question ?', `| Question | Graphique
| Comparer des groupes | Barres horizontales ou verticales
| Montrer une évolution | Courbe
| Montrer la répartition d'une mesure | Histogramme ou boîte à moustaches
| Montrer un lien entre deux mesures | Nuage de points
| Montrer les parts d'un tout | Barre empilée ; camembert avec trois parts au plus`],
['Les règles qui évitent les pièges', `- L'axe d'un graphique en barres commence à zéro.
- Un seul message par graphique.
- Pas de relief en 3D : il déforme.
- Les mêmes couleurs pour les mêmes groupes, du début à la fin.
- Le lecteur comprend sans lire le texte : titre, unités, source, effectif.
> Titre faible : « Graphique 3 : eau ». Titre fort : « Graphique 3. Accès à l'eau selon la participation, en % (n = 385) ».`],
['Le tableau croisé', `Mettez la variable qui explique en lignes, et calculez les pourcentages dans son sens.
| | Accès | Pas d'accès | Total
| Participe | 112 (70,0 %) | 48 (30,0 %) | 160 (100 %)
| Ne participe pas | 117 (52,0 %) | 108 (48,0 %) | 225 (100 %)
| Ensemble | 229 (59,5 %) | 156 (40,5 %) | 385 (100 %)
On compare ensuite de haut en bas : 70 % contre 52 %.`],
['Commenter : trois phrases', `Le commentaire ne relit pas tout le tableau. Il dit l'essentiel.
- **Le résultat principal** : « 70 % des participants ont accès à l'eau, contre 52 % des autres. »
- **La taille de l'écart** : « L'écart est de 18 points. »
- **La nuance** : « Près d'un participant sur trois reste pourtant sans accès. »
L'explication viendra dans la discussion.`],
],
X: [
{ q: 'Dans le tableau ci-dessus, quel pourcentage des ménages ayant accès participe aux réunions ? (une décimale)', r: 48.9, tol: 0.06, c: `112 / 229 = 48,9 %. Ce n'est pas la même question que 70,0 % : ici, on part des ménages qui ont accès. Le sens du pourcentage change le message.` },
{ q: 'Écrivez un commentaire de trois phrases pour ce résultat inventé : ville 72 % d\'accès, campagne 54 %.', g: ['Le résultat principal vient d\'abord', 'L\'écart est calculé', 'Aucune cause n\'est affirmée'], c: `« L'accès est plus fréquent en ville (72 %) qu'à la campagne (54 %). L'écart est de 18 points. Dans les deux zones, au moins un ménage sur quatre reste sans accès. »` },
],
E: ['Mettre un tableau et un graphique qui disent la même chose.', 'Laisser un tableau sans l\'annoncer ni le commenter.', 'Couper l\'axe pour rendre un écart impressionnant.', 'Donner des pourcentages sans effectif quand le groupe compte moins de 30 personnes.'],
Q: [
['Pour montrer l\'inflation de 2020 à 2026, on choisit…', ['Une courbe', 'Un camembert', 'Un nuage de mots', 'Une carte'], 'Une évolution se lit sur une courbe.'],
['L\'axe des barres commence à 50 au lieu de 0. L\'effet est…', ['D\'exagérer les différences', 'De réduire les différences', 'De rendre le graphique plus juste', 'Nul'], 'La longueur des barres ne correspond plus aux valeurs.'],
['Un camembert reste lisible avec…', ['Deux ou trois parts', 'Dix parts', 'Des valeurs négatives', 'Deux années à comparer'], 'Au-delà, les barres sont plus claires.'],
['Le commentaire d\'un tableau doit d\'abord…', ['Dire le résultat principal', 'Relire chaque case', 'Présenter une théorie', 'S\'excuser des limites'], 'Le lecteur attend le message.'],
['Pour comparer deux groupes de tailles différentes, on utilise…', ['Les pourcentages, avec les effectifs', 'Les effectifs seuls', 'La somme des deux groupes', 'Le plus grand groupe'], 'Les pourcentages rendent les groupes comparables.'],
] };

N.n16 = { et: 'E', ic: 'graph', t: 'Intervalle de confiance et test : comprendre le hasard', min: 40, lab: 'inf', obj: ['Calculer un intervalle de confiance', 'Comprendre la valeur p', 'Distinguer significatif et important'],
S: [
['Pourquoi le hasard compte', `Vous n'avez interrogé qu'une partie de la population. Avec d'autres personnes, le résultat aurait un peu changé. L'intervalle de confiance montre cette incertitude.`],
['Intervalle pour une proportion', `Marge = 1,96 × racine de [p × (1 − p) / n]
> 70 % de 160 participants ont accès. 0,70 × 0,30 = 0,21. 0,21 / 160 = 0,0013125. Racine : 0,0362. Fois 1,96 : 0,071.
> L'intervalle va de 62,9 % à 77,1 %.
On écrit : « 70,0 % des participants ont accès (IC à 95 % : 62,9 à 77,1). » La méthode donne un intervalle qui contient la vraie valeur environ 95 fois sur 100.`],
['Intervalle pour une moyenne', `Marge = t × écart-type / racine de n
> Dix temps de marche : moyenne 27,0, écart-type 15,3. Erreur standard : 15,3 / 3,162 = 4,84. Avec 10 valeurs, t = 2,262. Marge : 10,9.
> L'intervalle va de 16,1 à 37,9 minutes. Il est large, car dix personnes, c'est peu.`],
['Le test, en une image', `Un test imagine un monde où il n'y a aucune différence. C'est l'hypothèse nulle. Il demande ensuite : dans ce monde, mes données seraient-elles étonnantes ?
La **valeur p** est la probabilité d'obtenir un écart au moins aussi grand que le vôtre, si aucune différence n'existe.
- p petit (souvent sous 0,05) : les données étonnent ; on rejette l'hypothèse nulle.
- p grand : on ne peut pas conclure. On n'a pas prouvé qu'il n'y a pas de différence.
! La valeur p n'est pas la probabilité que votre hypothèse soit vraie.`],
['Significatif ne veut pas dire important', `Avec 20 000 personnes, un écart de 0,5 point peut être significatif et sans intérêt. Avec 20 personnes, un grand écart peut rester non significatif.
Donnez toujours trois choses : la taille de l'écart, son intervalle, puis la valeur p.
| Erreur | Ce qui se passe
| Type 1 | On croit voir une différence qui n'existe pas
| Type 2 | On rate une différence qui existe`],
],
X: [
{ q: 'Dans un sondage, 40 % de 400 personnes répondent oui. Quelle est la marge d\'erreur, en points ? (une décimale)', r: 4.8, tol: 0.06, c: `0,40 × 0,60 = 0,24. 0,24 / 400 = 0,0006. Racine : 0,0245. Fois 1,96 : 0,048, soit 4,8 points. L'intervalle va de 35,2 % à 44,8 %.` },
{ q: 'Une étude trouve p = 0,20. L\'auteur écrit : « Il est prouvé que la formation n\'a aucun effet. » Corrigez.', g: ['Le mot « prouvé » disparaît', 'La taille de l\'échantillon est évoquée'], c: `« Nos données ne permettent pas de conclure à un effet de la formation (p = 0,20). L'échantillon est peut-être trop petit pour le détecter. »` },
],
E: ['Écrire « p = 0,000 ». Écrivez « p < 0,001 ».', 'Faire vingt tests et ne montrer que celui qui marche.', 'Conclure « aucun effet » quand p dépasse 0,05.', 'Oublier la taille de l\'écart.'],
Q: [
['IC à 95 % : 62,9 % à 77,1 %. Cet intervalle montre…', ['L\'incertitude due à l\'échantillon', 'La part des réponses fausses', 'Les réponses du premier et du dernier', 'Les erreurs de saisie'], 'Un autre échantillon donnerait un résultat un peu différent.'],
['Pour un intervalle plus étroit, il faut…', ['Plus de personnes', 'Moins de personnes', 'Plus de questions', 'Un autre logiciel'], 'La marge diminue quand n augmente.'],
['p = 0,01 signifie que…', ['Un tel écart serait rare s\'il n\'y avait aucune différence', 'L\'hypothèse est vraie à 99 %', 'L\'effet est très grand', '1 % des gens sont concernés'], 'La valeur p se calcule en supposant qu\'il n\'y a pas de différence.'],
['Un écart de 0,2 point est significatif avec 50 000 personnes. Il est…', ['Peut-être sans importance pratique', 'Forcément important', 'Forcément faux', 'Impossible'], 'Il faut regarder la taille de l\'écart.'],
['Rater une différence qui existe vraiment est…', ['Une erreur de type 2', 'Une erreur de type 1', 'Une erreur de saisie', 'Une fraude'], 'Elle est fréquente avec de petits échantillons.'],
] };

N.n17 = { et: 'E', ic: 'graph', t: 'Comparer des moyennes entre groupes', min: 40, lab: 'st', obj: ['Choisir entre test t, ANOVA et leurs remplaçants', 'Lire un résultat complet', 'Donner une taille d\'effet'],
S: [
['Choisir en trois questions', `Combien de groupes ? Les mêmes personnes ou des personnes différentes ? Les données sont-elles à peu près en cloche ?
| Situation | Test habituel | Si petit échantillon très irrégulier
| 2 groupes différents | Test t de Welch | Mann-Whitney
| Mêmes personnes, avant et après | Test t apparié | Wilcoxon
| 3 groupes ou plus | ANOVA, puis Tukey | Kruskal-Wallis
| Mêmes personnes, 3 mesures ou plus | ANOVA à mesures répétées | Friedman`],
['Deux groupes : un exemple complet', `Temps de marche dans deux villages, en minutes.
| Village | Valeurs | Moyenne | Variance
| A | 14, 18, 20, 22, 16, 25, 19, 18 | 19 | 11,71
| B | 22, 27, 24, 30, 26, 21, 33, 25 | 26 | 16
- Écart : 26 − 19 = 7 minutes.
- Erreur de l'écart : racine de (11,71 / 8 + 16 / 8) = racine de 3,464 = 1,861.
- t = 7 / 1,861 = 3,76. Avec 13,7 degrés de liberté, p = 0,002.
> « Les habitants de B marchent 7,0 minutes de plus (IC à 95 % : 3,0 à 11,0 ; t(13,7) = 3,76 ; p = 0,002). »`],
['Avant et après', `Dix élèves, une note avant et une note après une formation. On travaille sur la différence de chacun.
> Différence moyenne : 2,4 points. Écart-type des différences : 1,17. t = 2,4 / (1,17 / racine de 10) = 6,47, avec 9 degrés de liberté, p < 0,001.
! Sans groupe témoin, on ne sait pas si les notes auraient monté sans la formation.`],
['Trois groupes ou plus', `Faire plusieurs tests t augmente le risque de fausse découverte. L'ANOVA pose une seule question : au moins un groupe est-il différent ? Si oui, le test de Tukey dit lesquels.
> F(2, 12) = 33,9 ; p < 0,001. Tukey : les trois écoles diffèrent deux à deux.`],
['La taille d\'effet', `Le **d de Cohen** divise l'écart par l'écart-type. Repères courants : 0,2 petit, 0,5 moyen, 0,8 grand. Pour les deux villages, d = 1,88 : très grand. Dans une ANOVA, on donne **êta carré**, la part des différences expliquée par les groupes.`],
],
X: [
{ q: 'Groupe 1 : moyenne 14, groupe 2 : moyenne 12, écart-type commun 4. Calculez le d de Cohen.', r: 0.5, tol: 0.001, c: `(14 − 12) / 4 = 0,5 : effet moyen.` },
{ q: 'Quel test ? a) La satisfaction de 40 clients de trois agences. b) Le poids de 25 enfants en janvier et en juin. c) Le revenu, très inégal, de 9 vendeuses et de 8 vendeurs.', g: ['a) trois groupes différents', 'b) les mêmes enfants', 'c) deux petits groupes irréguliers'], c: `a) ANOVA, ou Kruskal-Wallis si la satisfaction est notée de 1 à 5. b) Test t apparié. c) Mann-Whitney.` },
{ q: 'Dans le fichier d\'entraînement, quel est l\'écart moyen de temps, en minutes, entre les ménages qui ne participent pas et ceux qui participent ? (une décimale)', r: 6.0, tol: 0.11, c: `27,0 − 21,0 = 6,0 minutes (IC à 95 % : 3,6 à 8,4 ; test de Welch, p < 0,001 ; d = 0,49). ` + JEU },
],
E: ['Utiliser un test pour groupes différents alors que ce sont les mêmes personnes.', 'Faire six tests t au lieu d\'une ANOVA.', 'Donner p sans les moyennes.', 'Conclure à un effet de la formation sans groupe témoin.'],
Q: [
['Mêmes patients, avant et après un traitement :', ['Test t apparié', 'Test t de Welch', 'Khi-deux', 'ANOVA à un facteur'], 'Chaque patient est comparé à lui-même.'],
['Quatre communes, une moyenne chacune :', ['ANOVA', 'Un seul test t', 'Corrélation', 'Alpha de Cronbach'], 'Plus de deux groupes.'],
['L\'ANOVA est significative. Ensuite, on utilise Tukey pour…', ['Savoir quels groupes diffèrent', 'Calculer la médiane', 'Corriger les données', 'Vérifier l\'orthographe'], 'L\'ANOVA dit seulement qu\'il y a au moins une différence.'],
['d = 0,1 et p < 0,001. L\'effet est…', ['Réel mais très petit', 'Très grand', 'Absent', 'Moyen'], 'La valeur p ne dit pas la taille.'],
['Douze valeurs, avec deux très grandes, dans deux groupes :', ['Mann-Whitney', 'Test t apparié', 'Régression logistique', 'Tukey'], 'Il travaille sur les rangs et résiste aux grandes valeurs.'],
] };

N.n18 = { et: 'E', ic: 'graph', t: 'Khi-deux : relier deux catégories', min: 35, lab: 'st', obj: ['Construire le tableau attendu', 'Calculer le khi-deux', 'Mesurer la force du lien'],
S: [
['L\'idée', `On compare ce que l'on observe à ce que l'on attendrait s'il n'y avait aucun lien. Plus l'écart est grand, plus le lien est probable.`],
['Le calcul complet', `Effectif attendu = total de la ligne × total de la colonne / total général.
| | Accès | Pas d'accès | Total
| Participe : observé (attendu) | 112 (95,2) | 48 (64,8) | 160
| Ne participe pas : observé (attendu) | 117 (133,8) | 108 (91,2) | 225
| Total | 229 | 156 | 385
Pour chaque case : (observé − attendu)² / attendu.
- 2,98 + 4,37 + 2,12 + 3,11 = 12,57 (avec les valeurs exactes).
- Degrés de liberté : (lignes − 1) × (colonnes − 1) = 1. Le seuil à 5 % est 3,84.
12,57 dépasse 3,84 : le lien est significatif (p < 0,001).`],
['La force du lien', `Le **V de Cramér** va de 0 (aucun lien) à 1 (lien total). Dans un tableau à quatre cases, il est égal à phi.
> phi = racine de (12,57 / 385) = 0,18. Le lien existe, mais il est modeste.
Ajoutez l'écart en points : 70,0 − 52,0 = 18 points. C'est ce que le lecteur retient.`],
['Les conditions', `- Chaque personne est comptée une seule fois.
- Les effectifs attendus sont d'au moins 5 dans la plupart des cases (80 % au moins).
- On calcule avec les effectifs, jamais avec les pourcentages.
Si les effectifs sont trop petits, utilisez le **test exact de Fisher**, ou regroupez des catégories proches quand cela a du sens. Pour les mêmes personnes interrogées deux fois (oui ou non), utilisez **McNemar**.`],
],
X: [
{ q: 'Ligne de 80 personnes, colonne de 50 personnes, total de 200. Quel est l\'effectif attendu ?', r: 20, tol: 0, c: `80 × 50 / 200 = 20.` },
{ q: 'Un tableau a 3 lignes et 4 colonnes. Combien de degrés de liberté ?', r: 6, tol: 0, c: `(3 − 1) × (4 − 1) = 6.` },
{ q: 'Tableau 2 × 3 inventé : (30, 20, 10) et (15, 25, 20). Calculez le khi-deux. (une décimale)', r: 8.9, tol: 0.06, c: `Totaux des colonnes : 45, 45, 30. Attendus dans chaque ligne : 22,5 ; 22,5 ; 15. Somme : 2,5 + 0,278 + 1,667, deux fois = 8,89. Avec 2 degrés de liberté, p = 0,012. V = 0,27.` },
],
E: ['Mettre des pourcentages dans le calcul.', 'Dire « X cause Y » après un khi-deux.', 'Garder dix catégories avec deux personnes dans chacune.', 'Oublier de donner les pourcentages au lecteur.'],
Q: [
['Le khi-deux compare…', ['Les effectifs observés et attendus', 'Deux moyennes', 'Deux médianes', 'Deux questionnaires'], 'C\'est l\'écart entre les deux qui compte.'],
['Le khi-deux est 12,57 et le seuil est 3,84. On conclut à…', ['Un lien significatif', 'Une absence de lien', 'Un lien parfait', 'Une erreur de calcul'], 'La valeur dépasse le seuil.'],
['V de Cramér = 0,05. Le lien est…', ['Très faible', 'Très fort', 'Négatif', 'Parfait'], 'Il va de 0 à 1.'],
['Des effectifs attendus de 2 et 3 dans un tableau à quatre cases :', ['Test exact de Fisher', 'Khi-deux sans précaution', 'Test t', 'ANOVA'], 'Fisher convient aux petits effectifs.'],
['Mêmes 90 personnes, réponse oui ou non avant et après :', ['McNemar', 'Khi-deux ordinaire', 'Tukey', 'Mann-Whitney'], 'Les réponses viennent des mêmes personnes.'],
] };

N.n19 = { et: 'E', ic: 'graph', t: 'Corrélation et régression linéaire', min: 40, lab: 'st', obj: ['Lire un nuage de points', 'Interpréter pente et R²', 'Vérifier les conditions'],
S: [
['Commencer par le dessin', `Avant tout calcul, dessinez le nuage de points. Monte-t-il ? Descend-il ? Est-il droit ou courbe ? Un point est-il très loin des autres ?`],
['La corrélation', `Le coefficient **r de Pearson** va de −1 à +1.
| Valeur de r (sans le signe) | Lecture courante
| 0,1 | Faible
| 0,3 | Moyenne
| 0,5 et plus | Forte
Le signe donne le sens : positif, les deux montent ensemble ; négatif, l'une monte quand l'autre descend. Pour des rangs, des échelles ou un nuage courbe qui monte toujours, utilisez **Spearman**.`],
['La droite de régression', `Elle permet de prévoir. y = ordonnée + pente × x.
> Huit ménages. Distance en km : 0,2 ; 0,4 ; 0,5 ; 0,8 ; 1,0 ; 1,2 ; 1,5 ; 1,6. Temps en minutes : 10, 14, 13, 20, 22, 30, 31, 36.
> Résultat : temps = 5,65 + 18,2 × distance. r = 0,984 ; R² = 0,969.
- **Pente** : un kilomètre de plus ajoute 18,2 minutes en moyenne.
- **Ordonnée** : 5,65 minutes à distance nulle, par exemple l'attente.
- **R²** : la distance explique 96,9 % des différences de temps dans ce petit exemple.`],
['Plusieurs explications à la fois', `La régression multiple isole chaque facteur « à autres facteurs égaux ».
| Variable | Effet sur le temps (minutes) | p
| Participe | −6,0 | < 0,001
| Ville | +1,4 | 0,33
| Taille du ménage | +0,6 | 0,055
> « À zone, revenu et taille égaux, les participants mettent 6,0 minutes de moins (IC à 95 % : 3,5 à 8,5). Le modèle explique 6,8 % des différences. »
Un R² faible est fréquent quand on étudie des personnes. Dites-le simplement : beaucoup d'autres choses comptent.`],
['Vérifier', `- Le lien est à peu près droit.
- Les écarts à la droite n'ont pas de forme particulière.
- Deux explications ne disent pas la même chose (VIF sous 5 en général).
- Comptez au moins 10 à 15 personnes par variable explicative.
! Ne prévoyez pas hors de vos données. Avec des distances de 0,2 à 1,6 km, ne dites rien pour 10 km.`],
],
X: [
{ q: 'Avec temps = 5,65 + 18,2 × distance, quel temps prévoit-on pour 1,3 km ? (une décimale)', r: 29.3, tol: 0.06, c: `18,2 × 1,3 = 23,66. Plus 5,65 = 29,31 minutes.` },
{ q: 'r = −0,40. Quelle part des différences est commune aux deux variables, en % ?', r: 16, tol: 0, c: `R² = 0,40 × 0,40 = 0,16, soit 16 %. Le signe disparaît quand on met au carré.` },
{ q: 'Un journal écrit : « Les pays qui mangent plus de chocolat ont plus de prix Nobel, donc le chocolat rend intelligent. » Répondez en deux phrases.', g: ['Une autre variable explique les deux', 'Le mot cause est refusé'], c: `Les deux sont liés à la richesse du pays, qui finance la recherche et permet d'acheter du chocolat. Un lien entre pays ne prouve rien sur les personnes.` },
],
E: ['Conclure à une cause à partir de r.', 'Oublier l\'unité de la pente.', 'Mettre huit explications avec quarante personnes.', 'Cacher un R² faible.'],
Q: [
['r = 0,02 et le nuage forme un U. Que dire ?', ['Il y a un lien, mais il n\'est pas droit', 'Il n\'y a aucun lien', 'Le lien est très fort et droit', 'Le calcul est faux'], 'r mesure seulement les liens en ligne droite.'],
['Pente = 250 gourdes par année d\'étude. Cela veut dire que…', ['Une année de plus va avec 250 gourdes de plus en moyenne', 'Tout le monde gagne 250 gourdes', '250 personnes ont étudié', 'Le revenu double chaque année'], 'La pente est l\'effet moyen d\'une unité de plus.'],
['R² = 0,07 signifie que le modèle explique…', ['7 % des différences', '70 % des différences', '0,07 % des personnes', '93 % des différences'], 'Il reste beaucoup d\'autres causes.'],
['Prévoir pour x = 50 quand vos données vont de 1 à 10, c\'est…', ['Risqué : on sort des données', 'Plus précis', 'Toujours permis', 'Une corrélation'], 'Rien ne dit que la droite continue.'],
['« À autres facteurs égaux » est l\'intérêt de…', ['La régression multiple', 'La médiane', 'Le camembert', 'Le pré-test'], 'Elle isole chaque facteur parmi ceux du modèle.'],
] };

N.n20 = { et: 'E', ic: 'graph', t: 'Régression logistique : expliquer un oui ou un non', min: 40, lab: 'eco', obj: ['Savoir quand l\'utiliser', 'Lire un rapport de cotes', 'Présenter le tableau final'],
S: [
['Quand l\'utiliser ?', `Quand la variable expliquée a deux réponses : a accès ou non, a réussi ou non, est vacciné ou non. La régression linéaire ne convient pas, car elle pourrait prévoir 130 % ou −10 %.`],
['Probabilité et cote', `| Probabilité | Cote (oui pour un non)
| 50 % | 1
| 75 % | 3
| 20 % | 0,25
Cote = p / (1 − p). La régression logistique compare des cotes. Le **rapport de cotes** (OR) dit combien de fois la cote est multipliée.
- OR = 1 : pas de lien.
- OR supérieur à 1 : la réponse « oui » est plus fréquente.
- OR inférieur à 1 : elle est moins fréquente.`],
['Un tableau complet', `Expliquer l'accès à l'eau de 385 ménages (données inventées).
| Variable | OR ajusté | IC à 95 % | p
| Participe aux réunions | 2,16 | 1,39 à 3,34 | 0,001
| Vit en ville | 1,87 | 1,14 à 3,07 | 0,014
| Revenu, par 10 000 gourdes | 1,58 | 1,16 à 2,14 | 0,004
| Taille du ménage | 0,97 | 0,87 à 1,08 | 0,57
> « À zone, revenu et taille égaux, la cote d'accès à l'eau est 2,16 fois plus élevée chez les participants (IC à 95 % : 1,39 à 3,34). »
Si l'intervalle contient 1, comme pour la taille du ménage, le lien n'est pas significatif.`],
['L\'erreur la plus fréquente', `OR = 2,16 ne veut pas dire « 2,16 fois plus de chances ». Ici, 70 % contre 52 %, cela fait 1,35 fois plus. Le rapport de cotes grossit l'écart quand le phénomène est fréquent.
Pour un lecteur non spécialiste, donnez des probabilités prévues :
| Ménage | Ne participe pas | Participe
| Campagne | 46 % | 65 %
| Ville | 62 % | 78 %`],
],
X: [
{ q: 'Une probabilité de 80 % donne quelle cote ?', r: 4, tol: 0.001, c: `0,80 / 0,20 = 4 : quatre « oui » pour un « non ».` },
{ q: 'Tableau : participants 112 avec accès, 48 sans ; autres 117 avec, 108 sans. Calculez le rapport de cotes brut. (deux décimales)', r: 2.15, tol: 0.011, c: `(112 × 108) / (48 × 117) = 12 096 / 5 616 = 2,15.` },
{ q: 'OR = 0,60, IC à 95 % : 0,31 à 1,15. Rédigez la phrase de résultat.', g: ['La direction du lien est dite', 'L\'intervalle contient 1, donc pas de conclusion'], c: `« La cote paraît plus faible dans ce groupe (OR = 0,60), mais l'intervalle à 95 % (0,31 à 1,15) contient 1 : nos données ne permettent pas de conclure. »` },
],
E: ['Lire un OR comme un risque relatif.', 'Oublier de dire quelle est la catégorie de référence.', 'Garder seulement les variables significatives et cacher les autres.', 'Mettre beaucoup de variables alors que peu de personnes ont répondu « oui ».'],
Q: [
['Laquelle de ces variables appelle une régression logistique ?', ['A abandonné l\'école : oui ou non', 'Le revenu en gourdes', 'La température', 'La note sur 100'], 'Deux réponses possibles.'],
['OR = 1 signifie…', ['Aucun lien', 'Un lien parfait', 'Une probabilité de 100 %', 'Une personne'], 'Les cotes sont égales.'],
['IC à 95 % de 1,14 à 3,07 : le lien est…', ['Significatif à 5 %', 'Non significatif', 'Négatif', 'Impossible à lire'], 'L\'intervalle ne contient pas 1.'],
['Pour un public non spécialiste, le plus clair est de donner…', ['Des probabilités prévues en %', 'Les logarithmes', 'Le code du logiciel', 'La seule valeur p'], 'Tout le monde comprend 46 % contre 65 %.'],
['OR = 0,5 : la cote est…', ['Divisée par deux', 'Multipliée par cinq', 'Nulle', 'Inchangée'], '0,5 est la moitié de 1.'],
] };
N.n21 = { et: 'F', ic: 'groupe', t: 'Transcrire et coder des entretiens', min: 35, lab: 'qda', obj: ['Transcrire fidèlement', 'Créer des codes', 'Tenir un livre de codes'],
S: [
['Transcrire', `Écrivez ce qui est dit, sans embellir. Gardez les hésitations quand elles comptent. Numérotez les tours de parole. Remplacez les noms par des codes : E07 pour l'entretien 7.
> **C** : Racontez-moi la dernière réunion.
> **E07** : J'y suis pas allée. (silence) Le jour du marché, moi je peux pas. Et puis… c'est toujours les mêmes qui parlent.
Entretien en créole ? Transcrivez en créole, analysez dans cette langue si possible, et traduisez seulement les extraits cités. Donnez les deux versions en annexe.`],
['Coder : mettre une étiquette', `Un code est un mot ou une courte phrase qui résume le sens d'un extrait.
| Extrait | Code
| « Le jour du marché, moi je peux pas. » | Horaire incompatible
| « C'est toujours les mêmes qui parlent. » | Parole confisquée
Un même extrait peut porter deux codes. Un code décrit ce que la personne dit, pas ce que vous en pensez.`],
['Deux chemins', `- **Partir du terrain** (inductif) : les codes naissent de la lecture.
- **Partir de la théorie** (déductif) : les codes viennent du cadre conceptuel.
Beaucoup de mémoires font les deux : une dizaine de codes prévus, et des codes nouveaux quand une surprise apparaît. Dites-le dans la méthode.`],
['Le livre de codes', `| Code | Définition | On l'utilise quand… | On ne l'utilise pas quand…
| Horaire incompatible | La réunion tombe pendant une activité nécessaire | La personne cite un travail, un marché, un enfant | La personne n'a pas été prévenue
| Parole confisquée | Quelques-uns parlent pour tous | La personne dit qu'on ne l'écoute pas | La personne n'aime pas parler en public
Au début, on a souvent 40 à 60 codes. On regroupe, on renomme, et il en reste 15 à 25.`],
['Vérifier avec une deuxième personne', `Donnez dix pages et votre livre de codes à une autre personne. Comparez. Le **kappa de Cohen** mesure l'accord au-delà du hasard. Entre 0,61 et 0,80, on parle souvent d'accord fort. Discutez surtout les désaccords : ils montrent les définitions floues.`],
],
X: [
{ q: 'Codez cet extrait inventé : « On nous a prévenus la veille. Mon mari dit que ces réunions ne servent à rien. Mais ma voisine y va, et elle a eu le robinet. »', g: ['Un code sur l\'annonce', 'Un code sur l\'entourage', 'Un code sur l\'intérêt perçu'], c: `Trois codes possibles : « annonce tardive », « avis du conjoint », « bénéfice vu chez les autres ». Une autre personne peut choisir d'autres mots. Le sens doit rester proche.` },
{ q: 'Deux codeurs sont d\'accord sur 34 extraits sur 40. Quel est le pourcentage d\'accord ?', r: 85, tol: 0, c: `34 / 40 = 85 %. Le kappa sera plus bas, car il retire l'accord dû au hasard. Avec 22 « présent » et 12 « absent » en commun, et 3 désaccords dans chaque sens, il vaut 0,68.` },
],
E: ['Corriger la façon de parler des personnes.', 'Créer un code pour une seule phrase et ne jamais le réutiliser.', 'Coder avec un jugement : « paresse », « ignorance ».', 'Perdre le lien entre l\'extrait et l\'entretien.'],
Q: [
['« J\'ai peur que mes voisins l\'apprennent. » Quel est le meilleur code ?', ['Peur du regard des autres', 'Mauvaise voisine', 'Personne compliquée', 'Question 7'], 'Il décrit ce que la personne exprime, sans la juger.'],
['Un livre de codes contient surtout…', ['Le nom, la définition et l\'usage de chaque code', 'Les mots de passe', 'La liste des participants', 'Les résultats des tests'], 'Il permet à deux personnes de coder pareil.'],
['Coder à partir de la théorie est une démarche…', ['Déductive', 'Inductive', 'Aléatoire', 'Statistique'], 'On part du cadre vers les données.'],
['Kappa = 0,68 indique un accord…', ['Fort', 'Nul', 'Parfait', 'Négatif'], 'Repère courant : 0,61 à 0,80.'],
['Pour un entretien en créole, on conseille de…', ['Transcrire en créole et traduire les extraits cités', 'Résumer de mémoire en français', 'Refaire l\'entretien en français', 'Supprimer les passages difficiles'], 'Le sens reste proche des mots de la personne.'],
] };

N.n22 = { et: 'F', ic: 'groupe', t: 'De l\'analyse thématique à un texte solide', min: 35, lab: 'qda', obj: ['Passer des codes aux thèmes', 'Écrire avec des extraits', 'Montrer la rigueur du travail'],
S: [
['Six étapes', `Braun et Clarke (2006) proposent six étapes :
- se familiariser avec les données : lire et relire ;
- produire les premiers codes ;
- chercher des thèmes ;
- revoir les thèmes ;
- les définir et les nommer ;
- rédiger.
On revient souvent en arrière. C'est normal.`],
['Du code au thème', `Un thème n'est pas un sujet. C'est une idée qui répond à la question.
| Codes | Sujet (trop vague) | Thème (une idée)
| Horaire incompatible, annonce tardive, distance | Organisation | Les réunions sont organisées pour ceux qui ont du temps
| Parole confisquée, décisions déjà prises | Pouvoir | Venir ne sert à rien quand tout est décidé avant
Test : pouvez-vous dire votre thème dans une phrase complète ? Sinon, ce n'est encore qu'un sujet.`],
['Écrire un paragraphe de résultat', `Quatre temps : l'idée, l'extrait, l'explication, la nuance.
> **Idée** : pour plusieurs femmes, l'horaire décide de tout.
> **Extrait** : « Le jour du marché, moi je peux pas » (E07, vendeuse, 41 ans).
> **Explication** : la réunion tombe pendant la seule journée de revenu important. L'absence n'est donc pas un manque d'intérêt.
> **Nuance** : deux vendeuses viennent pourtant, quand une fille plus âgée garde l'étal.
Un extrait ne parle jamais tout seul. Expliquez-le toujours. Citez des personnes différentes.`],
['Prouver le sérieux', `| Critère | Ce que vous faites
| Crédibilité | Croiser entretiens, observations et documents ; faire relire à des participants
| Transférabilité | Décrire le lieu avec assez de détails
| Fiabilité du chemin | Garder le journal et le livre de codes
| Neutralité contrôlée | Dire d'où vous parlez et ce que cela change
Ces quatre critères viennent de Lincoln et Guba (1985). Ils jouent le rôle de la validité et de la fidélité en quantitatif.`],
['Relier aux chiffres', `Dans une étude mixte, un tableau commun aide beaucoup.
| Chiffre | Parole | Ce que l'on comprend
| 58 % des ménages ne participent pas | « Tout est décidé avant » | L'absence est aussi un avis sur le comité
Si les deux se contredisent, ne cachez rien. Cherchez pourquoi : c'est souvent la meilleure page du mémoire.`],
],
X: [
{ q: 'Transformez ces sujets en thèmes : « argent », « confiance ».', g: ['Une phrase complète', 'Une idée qui peut être discutée'], c: `« Payer sans voir les comptes nourrit le soupçon. » « On fait confiance à la personne, pas au comité. » (Idées inventées pour l'exercice.)` },
{ q: 'Écrivez un paragraphe de résultat en quatre temps avec un de vos extraits.', g: ['L\'idée vient avant l\'extrait', 'L\'extrait fait moins de quatre lignes', 'Il est expliqué', 'Il y a une nuance'], c: `Cachez l'extrait avec la main. Si le paragraphe garde un sens, il est bien construit. Sinon, l'extrait fait le travail à votre place.` },
],
E: ['Coller trois extraits à la suite sans un mot d\'explication.', 'Citer toujours la même personne.', 'Compter les thèmes comme des votes : « 60 % des personnes pensent… » avec dix entretiens.', 'Oublier le cas qui contredit le thème.'],
Q: [
['Lequel est un thème ?', ['Venir ne sert à rien quand tout est décidé avant', 'Les réunions', 'Le comité', 'Question 4 du guide'], 'C\'est une idée complète.'],
['Après un extrait, on doit…', ['L\'expliquer', 'En mettre un autre aussitôt', 'Changer de chapitre', 'Le traduire en chiffres'], 'Le lecteur attend votre analyse.'],
['Croiser entretiens, observations et documents s\'appelle…', ['La triangulation', 'La régression', 'La saturation', 'La transcription'], 'Plusieurs sources renforcent la crédibilité.'],
['Un participant contredit votre thème. Vous…', ['En parlez et nuancez le thème', 'Le retirez de l\'étude', 'Changez sa phrase', 'Le mettez en annexe sans le dire'], 'Le cas contraire rend l\'analyse plus solide.'],
['Avec 14 entretiens, on évite d\'écrire…', ['« 57 % des personnes pensent que… »', '« Plusieurs participants disent que… »', '« Une minorité raconte… »', '« E07 explique que… »'], 'Les pourcentages donnent une fausse précision.'],
] };

N.n23 = { et: 'G', ic: 'plume', t: 'Écrire l\'introduction, la conclusion et le résumé', min: 30, lab: 'r', obj: ['Construire une introduction complète', 'Conclure sans répéter', 'Écrire un résumé de 250 mots'],
S: [
['L\'introduction s\'écrit à la fin', `Écrivez-en une version au début pour vous guider. Réécrivez-la quand tout est fini. Elle contient sept éléments, dans cet ordre :
- le fait de départ ;
- le contexte ;
- le problème et le manque ;
- la question centrale ;
- les objectifs et les hypothèses ;
- la méthode, en trois lignes ;
- l'annonce du plan.
Longueur habituelle : 5 à 10 % du mémoire.`],
['La conclusion', `Elle répond à la question. Elle n'ajoute aucune donnée nouvelle.
- Rappel de la question, en une phrase.
- Réponse, claire et complète.
- Trois résultats qui la soutiennent.
- Ce que le travail apporte.
- Les limites principales.
- Des recommandations liées aux résultats.
- Une ouverture : la prochaine question.
> Une recommandation utile dit qui, quoi, comment. « Le comité pourrait tenir une réunion sur deux le dimanche, car les vendeuses sont absentes les jours de marché. »`],
['Le résumé', `Un bon résumé se lit seul. Une ou deux phrases par partie :
| Partie | Phrases | Exemple (données inventées)
| Contexte et but | 2 | Des points d'eau existent, mais tous les ménages n'y ont pas accès. Cette étude examine le lien avec la participation aux réunions.
| Méthode | 2 | 385 ménages ont répondu à un questionnaire et 14 personnes à un entretien.
| Résultats | 2 ou 3 | 70 % des participants ont accès à l'eau, contre 52 % des autres. L'écart reste après prise en compte de la zone et du revenu.
| Conclusion | 1 ou 2 | L'horaire et l'information expliquent une partie des absences.
| Mots-clés | 4 à 6 | eau potable, participation, gouvernance locale, Haïti
Évitez les citations, les abréviations et les phrases comme « des résultats intéressants ont été trouvés ».`],
],
X: [
{ q: 'Un mémoire compte 90 pages. L\'introduction représente 7 %. Combien de pages environ ? (une décimale)', r: 6.3, tol: 0.06, c: `90 × 0,07 = 6,3 pages.` },
{ q: 'Transformez cette recommandation : « L\'État doit améliorer l\'éducation. »', g: ['Un responsable précis', 'Une action possible', 'Un lien avec un résultat'], c: `« La direction du lycée pourrait ouvrir la bibliothèque jusqu'à 18 h, puisque six élèves sur dix n'ont pas de lumière chez eux. » (Chiffre inventé pour l'exercice.)` },
{ q: 'Écrivez votre résumé en 250 mots au plus.', g: ['Le nombre de participants est donné', 'Au moins un résultat chiffré ou un thème clair', 'La réponse à la question est visible'], c: `Faites-le lire à quelqu'un qui ne connaît pas votre sujet. Il doit pouvoir dire ce que vous avez cherché, comment, et ce que vous avez trouvé.` },
],
E: ['Annoncer dans l\'introduction un plan différent du mémoire.', 'Ajouter un résultat nouveau dans la conclusion.', 'Recommander des choses sans lien avec les résultats.', 'Écrire un résumé qui annonce sans jamais donner de résultat.'],
Q: [
['La conclusion doit d\'abord…', ['Répondre à la question centrale', 'Remercier le jury', 'Présenter une nouvelle théorie', 'Recopier l\'introduction'], 'Le lecteur attend la réponse.'],
['Quelle phrase convient à un résumé ?', ['70 % des participants ont accès à l\'eau, contre 52 % des autres', 'Des résultats intéressants seront présentés', 'Voir le tableau 4, page 52', 'Je remercie mon directeur'], 'Elle donne un résultat.'],
['Quand écrire la version finale de l\'introduction ?', ['Quand tout le reste est fini', 'Le premier jour', 'Avant la collecte', 'Après la soutenance'], 'On annonce alors ce que l\'on a vraiment fait.'],
['Une bonne recommandation est liée…', ['À un résultat de l\'étude', 'À une opinion personnelle', 'À un auteur célèbre', 'À la mode du moment'], 'Elle doit être justifiée par les données.'],
['Le résumé contient…', ['Le but, la méthode, les résultats et la conclusion', 'Seulement le contexte', 'La liste des références', 'Les annexes'], 'Il se lit seul.'],
] };

N.n24 = { et: 'G', ic: 'plume', t: 'Rédiger les résultats et la discussion', min: 35, lab: 'r', obj: ['Séparer le fait et l\'interprétation', 'Construire une discussion', 'Présenter ses limites'],
S: [
['Résultats : ce que j\'ai trouvé', `Suivez l'ordre des objectifs. Pour chacun : une phrase d'annonce, un tableau ou une figure, un commentaire, une phrase de réponse.
Commencez par décrire les participants : nombre, sexe, âge, lieu. Le lecteur saura de qui vous parlez.`],
['Discussion : ce que cela veut dire', `| Résultats | Discussion
| « 70 % contre 52 %. » | « Cet écart peut s'expliquer par… »
| Passé ou présent, sans avis | Prudence : peut, semble, suggère
| Pas d'auteurs | Comparaison avec les auteurs
| Tableaux et extraits | Raisonnement`],
['Un paragraphe de discussion en cinq phrases', `> **Rappel** : les ménages qui participent ont plus souvent accès à l'eau.
> **Comparaison** : ce résultat va dans le sens d'Ostrom (1990), pour qui une ressource commune dure mieux quand les usagers prennent part aux règles.
> **Explication** : la réunion est peut-être le lieu où l'on apprend les horaires et où l'on demande un branchement.
> **Autre explication** : il se peut aussi que ceux qui ont déjà l'eau viennent davantage. Notre enquête, faite à un seul moment, ne permet pas de choisir.
> **Conséquence** : informer aussi les absents serait une piste utile.
La quatrième phrase est celle qui impressionne un jury.`],
['Les limites, sans s\'excuser', `Une limite se présente en trois temps : le fait, son effet possible, ce que vous avez fait.
> « L'enquête a eu lieu un jour de semaine. Les personnes qui travaillent loin sont peut-être moins présentes. Nous sommes donc repassés le samedi dans la moitié des quartiers. »
Quatre ou cinq limites suffisent. N'écrivez pas « faute de temps et de moyens » pour tout.`],
],
X: [
{ q: 'Classez : a) « Les filles obtiennent 12,4 et les garçons 11,1. » b) « Cette différence rejoint les travaux de X (2019). » c) « 18 personnes sur 40 citent le transport. » d) « Le coût pourrait expliquer cet abandon. »', g: ['Un fait seul va dans les résultats', 'Une comparaison ou une explication va dans la discussion'], c: `Résultats : a et c. Discussion : b et d.` },
{ q: 'Écrivez un paragraphe de discussion en cinq phrases sur votre résultat principal.', g: ['Un auteur est cité', 'Une autre explication est proposée', 'Les mots sont prudents'], c: `Vérifiez les verbes. « Prouve » et « démontre » conviennent rarement. « Suggère », « va dans le sens de » et « peut s'expliquer par » conviennent presque toujours.` },
],
E: ['Interpréter dans les résultats.', 'Répéter les chiffres dans la discussion sans les expliquer.', 'Citer seulement les auteurs qui sont d\'accord avec vous.', 'Ne donner aucune autre explication possible.'],
Q: [
['« Cet écart peut s\'expliquer par la distance » va dans…', ['La discussion', 'Les résultats', 'La méthode', 'Les annexes'], 'C\'est une interprétation.'],
['La première partie des résultats présente en général…', ['Les participants', 'Les recommandations', 'Les théories', 'Les remerciements'], 'On dit d\'abord de qui on parle.'],
['Proposer une autre explication montre…', ['De la rigueur', 'De la faiblesse', 'Une erreur de méthode', 'Un manque de lecture'], 'Vous reconnaissez ce que le plan ne permet pas de trancher.'],
['Votre résultat contredit un auteur connu. Vous…', ['Le dites et cherchez pourquoi', 'Le cachez', 'Changez votre chiffre', 'Supprimez l\'auteur'], 'Le terrain ou la méthode peuvent expliquer la différence.'],
['Une limite bien écrite donne le fait, l\'effet possible et…', ['Ce que vous avez fait pour le réduire', 'Le nom du responsable', 'Une excuse', 'Le prix de l\'étude'], 'Le lecteur voit que vous maîtrisez votre travail.'],
] };

N.n25 = { et: 'G', ic: 'toque', t: 'Réussir sa soutenance', min: 30, lab: 'r', obj: ['Construire dix à douze diapositives', 'Gérer son temps', 'Répondre aux questions du jury'],
S: [
['Le jury a déjà lu', `L'oral n'est pas la lecture du mémoire. Il montre que vous maîtrisez votre travail. Le jury veut savoir : comprenez-vous vos choix ? connaissez-vous vos limites ?`],
['Un modèle pour quinze minutes', `| Diapositive | Contenu | Temps
| 1 | Titre, nom, directeur | 0 min 30
| 2 et 3 | Problème et question | 2 min
| 4 | Objectifs et hypothèses | 1 min
| 5 | Cadre, en un schéma | 1 min 30
| 6 et 7 | Méthode | 2 min 30
| 8 à 10 | Trois résultats, un par diapositive | 4 min 30
| 11 | Discussion et limites | 1 min 30
| 12 | Réponse à la question, recommandations | 1 min 30
Une idée par diapositive. Six lignes au plus. Lettres de 24 points au moins. Un graphique vaut mieux qu'un grand tableau.`],
['Répéter', `- Une fois seul, à voix haute, avec une montre.
- Une fois filmé : regardez vos mains et votre vitesse.
- Une fois devant quelqu'un qui ne connaît pas le sujet.
Apprenez par cœur la première et la dernière phrase. Le reste se dit, il ne se récite pas. Préparez une version PDF sur une clé et une copie papier : le courant ou le projecteur peut manquer.`],
['Répondre au jury', `Quatre gestes : écouter jusqu'au bout, reformuler, répondre directement, s'arrêter.
| Question fréquente | Bonne direction
| Pourquoi ce sujet ? | Un fait précis, puis l'utilité
| Pourquoi cette taille d'échantillon ? | Le calcul ou la saturation
| Quelle est votre principale limite ? | Une vraie limite, et ce que vous avez fait
| Que feriez-vous autrement ? | Un choix concret
| Qu'apportez-vous de nouveau ? | Un lieu, un groupe ou un résultat
Vous ne savez pas ? Dites : « Mon étude ne permet pas de répondre. On pourrait l'examiner en… » C'est une bonne réponse.
Le robot guide du site joue le rôle du jury : essayez-le.`],
],
X: [
{ q: 'Votre exposé de 15 minutes compte 12 diapositives. Combien de secondes en moyenne par diapositive ?', r: 75, tol: 0, c: `15 × 60 / 12 = 900 / 12 = 75 secondes.` },
{ q: 'Répondez à voix haute, en moins d\'une minute : « Pourquoi vos résultats seraient-ils valables ailleurs ? »', g: ['La réponse arrive dans la première phrase', 'Elle reconnaît la limite', 'Elle dit à quels lieux semblables on peut penser'], c: `« Ils ne se généralisent pas à tout le pays. Ils peuvent éclairer des communes rurales qui ont le même type de comité et des distances proches. J'ai décrit le terrain en détail pour que le lecteur puisse juger. »` },
],
E: ['Lire ses diapositives.', 'Passer sept minutes sur le contexte.', 'Se défendre au lieu de répondre.', 'Finir par « voilà ».'],
Q: [
['En quinze minutes, il vaut mieux présenter…', ['Trois résultats bien expliqués', 'Tous les résultats rapidement', 'Aucun résultat', 'Vingt tableaux'], 'Le jury a le texte complet.'],
['Une question vous surprend. D\'abord, vous…', ['Reformulez-la calmement', 'Répondez très vite', 'Regardez votre directeur', 'Dites que c\'est hors sujet'], 'Vous vérifiez le sens et gagnez du temps.'],
['Une bonne diapositive contient…', ['Une idée et peu de texte', 'Un paragraphe entier du mémoire', 'Trois tableaux', 'Des lettres de 10 points'], 'Le public vous écoute au lieu de lire.'],
['Vous ne connaissez pas la réponse. Vous dites…', ['Ce que votre étude permet et ne permet pas de dire', 'Une réponse inventée', 'Rien du tout', 'Que la question est mauvaise'], 'L\'honnêteté est appréciée.'],
['Pourquoi préparer une version PDF et une copie papier ?', ['Le matériel ou le courant peut manquer', 'Pour les vendre', 'Le PDF est plus long', 'C\'est interdit de projeter'], 'On évite la panne le jour même.'],
] };

N.n26 = { et: 'G', ic: 'toque', t: 'Faire vivre son travail après la soutenance', min: 25, lab: 'r', obj: ['Transformer un mémoire en article', 'Écrire une note pour les décideurs', 'Rendre les résultats aux participants'],
S: [
['Trois publics, trois textes', `| Public | Format | Longueur
| Chercheurs | Article | 5 000 à 8 000 mots
| Décideurs, associations | Note de synthèse | 2 pages
| Participants et habitants | Réunion, affiche, radio | 10 minutes`],
['Du mémoire à l\'article', `Un article répond à **une seule** question. Prenez un seul résultat fort.
- Introduction : 1 à 2 pages, le manque et la question.
- Méthode : 1 à 2 pages, assez pour refaire.
- Résultats : 3 ou 4 tableaux ou figures au plus.
- Discussion : 2 pages.
Lisez trois articles récents de la revue visée et suivez ses consignes. Demandez avant qui sera auteur et dans quel ordre.`],
['Se méfier des fausses revues', `Des revues trompeuses, dites « prédatrices », demandent de l'argent sans vraie relecture. Signes d'alerte :
- un message flatteur que vous n'attendiez pas ;
- une promesse de publication en quelques jours ;
- des frais cachés ;
- un comité introuvable.
Vérifiez la revue dans le DOAJ, regardez ses anciens numéros et utilisez la liste de Think. Check. Submit. Demandez conseil à un encadreur avant de payer quoi que ce soit.`],
['La note de deux pages', `- Titre qui dit le résultat.
- Le problème, en cinq lignes.
- Trois résultats, avec un graphique.
- Trois actions possibles, avec un responsable.
- Votre contact et le lien vers le travail complet.
> « Quand les réunions changent de jour, plus de femmes participent » vaut mieux que « Étude sur la participation ».`],
['Déposer son travail', `Un dépôt en accès libre rend votre travail trouvable et lui donne une adresse stable. Sur ce site, la page Publications permet de proposer votre travail : l'équipe le relit avant de le mettre en ligne. Vérifiez d'abord les règles de votre université et retirez toute information personnelle sur les participants.`],
],
X: [
{ q: 'Écrivez le titre de votre note en une phrase qui donne le résultat.', g: ['Il y a un verbe', 'Le résultat est visible', 'Moins de quinze mots'], c: `Exemple inventé : « À Bellevue, un ménage sur deux ignore la date des réunions d'eau. »` },
{ q: 'Un message inconnu promet de publier votre article en 72 heures pour 150 dollars. Que vérifiez-vous ?', g: ['La présence dans le DOAJ', 'Les anciens numéros et le comité', 'L\'avis d\'un encadreur'], c: `Une vraie relecture prend des semaines, souvent des mois. 72 heures est un signe d'alerte très fort. Ne payez pas et n'envoyez pas votre texte.` },
],
E: ['Envoyer le même article à deux revues en même temps.', 'Couper le mémoire en petits morceaux presque identiques.', 'Oublier de citer le directeur ou les personnes qui ont aidé.', 'Ne jamais revenir voir les participants.'],
Q: [
['Un article tiré d\'un mémoire répond à…', ['Une seule question', 'Toutes les questions du mémoire', 'Aucune question', 'Dix questions au moins'], 'On choisit un résultat fort.'],
['Quel signe annonce une revue trompeuse ?', ['Une publication promise en trois jours', 'Une relecture de quatre mois', 'Des consignes précises aux auteurs', 'Une présence dans le DOAJ'], 'Une vraie relecture prend du temps.'],
['Une note pour décideurs tient en…', ['Deux pages', 'Cinquante pages', 'Une ligne', 'Deux cents pages'], 'Elle va à l\'essentiel.'],
['Envoyer un article à deux revues à la fois est…', ['Contraire aux règles', 'Conseillé', 'Obligatoire', 'Sans importance'], 'On attend la réponse de la première.'],
['Rendre les résultats aux participants, c\'est…', ['Une marque de respect et une vérification utile', 'Une perte de temps', 'Interdit par l\'éthique', 'Réservé aux médecins'], 'Ils peuvent aussi corriger une mauvaise lecture.'],
] };
/* ---------- compléments des huit premiers modules ---------- */
const P = {
m1: { et: 'A', S: [
['Du thème au sujet : quatre resserrements', `| Étape | Exemple
| Thème | L'eau
| Aspect | L'accès à l'eau et la participation des habitants
| Population et lieu | Les ménages de deux sections communales
| Période | De janvier à mars 2026
> Sujet : « Participation des ménages aux réunions d'eau et accès à l'eau potable dans deux sections communales, janvier à mars 2026 ».`],
['La grille de choix', `Vous hésitez entre trois sujets ? Notez chacun de 1 à 5 : intérêt pour vous, accès au terrain, lectures disponibles, temps, argent, sécurité. Additionnez. Un sujet qui a 1 en sécurité ou en accès au terrain est à écarter, même si le total est bon.`]],
X: [{ q: 'Resserrez ce thème en sujet : « Les réseaux sociaux ».', g: ['Une population', 'Un lieu', 'Une période', 'Un aspect précis'], c: `Exemple : « Usage de WhatsApp pour réviser les examens chez les élèves de terminale de deux lycées de Jacmel, année 2025-2026 ».` }],
E: ['Choisir un sujet parce qu\'il paraît savant.', 'Garder un terrain inaccessible ou dangereux.', 'Attendre le sujet parfait au lieu d\'en tester trois.'] },
m2: { et: 'B', S: [
['La problématique en cinq mouvements', `- **Constat** : un fait, avec sa source.
- **Ce que l'on sait** : deux ou trois auteurs.
- **Ce qui coince** : un manque, une contradiction, un cas non étudié.
- **Pourquoi c'est important** : pour qui, pour quoi.
- **La question**.
> Des points d'eau existent (constat). Des études lient la participation à la durée des ouvrages (savoir). Mais on sait peu de choses sur ceux qui ne participent pas (manque). Or ce sont souvent les ménages les plus pauvres (importance). Dans quelle mesure la participation est-elle liée à l'accès à l'eau ? (question)`],
['Tester sa question', `Une bonne question passe cinq tests : une seule idée, des mots définis, une réponse que l'on ne connaît pas encore, un terrain accessible, une réponse possible dans votre temps.`]],
X: [{ q: 'Améliorez : « Est-ce que la pauvreté est un problème pour l\'école ? »', g: ['On ne peut pas répondre par oui ou non', 'Le groupe et le lieu sont dits', '« Problème » est remplacé par quelque chose d\'observable'], c: `« Comment les familles de [lieu] qui ont plusieurs enfants décident-elles lesquels vont à l'école quand l'argent manque ? » ou « Dans quelle mesure le revenu du ménage est-il lié à l'absence scolaire à [lieu] ? »` }],
E: ['Poser trois questions centrales.', 'Écrire une question dont on connaît déjà la réponse.', 'Oublier le manque : le lecteur ne voit pas pourquoi chercher.'] },
m3: { et: 'C', S: [
['La matrice de synthèse', `Avant d'écrire, remplissez un tableau. Une ligne par texte, une colonne par question.
| Texte | Lieu | Méthode | Résultat | Limite
| Étude A (2018) | Village | 120 ménages | La distance freine l'usage | Une seule saison
| Étude B (2021) | Ville | 15 entretiens | Le prix freine l'usage | Un seul quartier
Lisez ensuite les colonnes de haut en bas : les accords et les écarts apparaissent. Chaque écart peut devenir un paragraphe. (Études inventées.)`],
['Le plan de la revue', `Trois plans marchent bien : par thème (le plus courant), par période, par débat. Évitez le plan « auteur par auteur ». Finissez chaque partie par deux lignes de bilan, et la revue entière par le manque que votre étude va traiter.`]],
X: [{ q: 'Reliez ces deux études en un paragraphe de trois phrases : A trouve que la distance freine l\'usage du point d\'eau ; B trouve que c\'est le prix.', g: ['Les deux auteurs sont dans le même paragraphe', 'Une explication de l\'écart est proposée'], c: `« Les freins varient selon le terrain. En milieu rural, A (2018) met en avant la distance, alors qu'en ville B (2021) insiste sur le prix. Cette différence peut venir de l'offre : l'eau est loin au village, mais proche et payante en ville. »` }],
E: ['Résumer les auteurs l\'un après l\'autre.', 'Ne garder que des textes de plus de vingt ans.', 'Oublier de conclure sur le manque.'] },
m4: { et: 'D', S: [
['Laisser la question décider', `| Votre question commence par… | Approche
| Combien, quelle part, quel lien | Quantitative
| Comment, quel sens, quelle expérience | Qualitative
| Combien, puis pourquoi | Mixte
Ne choisissez pas le quantitatif parce qu'il paraît sérieux, ni le qualitatif pour éviter les calculs.`],
['Ce que contient un chapitre de méthode', `Terrain, population, échantillon, outils, déroulement, analyse, éthique, limites. Écrivez-le comme une recette : un autre étudiant doit pouvoir refaire votre étude sans vous appeler.`]],
X: [{ q: 'Quelle approche ? a) La part des vendeuses qui épargnent. b) La façon dont elles parlent de la confiance. c) Les deux.', g: ['a) un nombre', 'b) un sens', 'c) une articulation'], c: `a) Quantitative. b) Qualitative. c) Mixte : par exemple un questionnaire à 200 vendeuses, puis 12 entretiens pour expliquer les réponses surprenantes.` }],
E: ['Copier la méthode d\'un autre mémoire.', 'Définir le quantitatif pendant trois pages sans décrire ce que l\'on a fait.', 'Annoncer une étude mixte sans jamais croiser les résultats.'] },
m5: { et: 'D', S: [
['Tirer au sort sans logiciel', `Tirage systématique : vous avez une liste de 600 élèves et vous en voulez 60. Le pas est 600 / 60 = 10. Tirez un nombre entre 1 et 10, par exemple 7. Prenez les numéros 7, 17, 27, 37, et ainsi de suite.
Sans liste ? Divisez la zone en grappes (quartiers, écoles), tirez des grappes, puis des ménages dans chacune.`],
['Le carnet de terrain', `Notez chaque jour : lieu, heure, nombre de refus, incidents, idées. Le taux de réponse se calcule avec ces notes : réponses obtenues divisées par personnes sollicitées.`]],
X: [{ q: 'Liste de 1 200 ménages, échantillon de 150. Quel est le pas du tirage systématique ?', r: 8, tol: 0, c: `1 200 / 150 = 8 : on prend un ménage sur huit.` }, { q: '426 ménages sollicités, 370 réponses. Quel est le taux de réponse, en % ? (une décimale)', r: 86.9, tol: 0.06, c: `370 / 426 = 0,8685, soit 86,9 %.` }],
E: ['Appeler « aléatoire » un choix fait dans la rue.', 'Remplacer un absent par son voisin sans le noter.', 'Oublier de compter les refus.'] },
m6: { et: 'E', S: [
['L\'ordre du travail', `- Nettoyer le fichier.
- Décrire chaque variable.
- Croiser les variables deux à deux.
- Tester les hypothèses.
- Vérifier avec un modèle à plusieurs variables.
- Revenir aux questions : ai-je répondu à chacune ?`],
['Écrire un plan d\'analyse avant de voir les données', `| Hypothèse | Variables | Test | Présentation
| H1 | Participation, accès | Khi-deux | Tableau croisé
| H2 | Participation, temps | Test t de Welch | Boîtes à moustaches
Ce plan vous protège : vous ne cherchez pas au hasard un résultat qui « marche ».`]],
X: [{ q: 'Quel test ? a) Sexe et choix de la filière. b) Âge et revenu. c) Note moyenne de quatre écoles.', g: ['a) deux catégories', 'b) deux nombres', 'c) plus de deux groupes'], c: `a) Khi-deux. b) Corrélation (Spearman si les revenus sont très inégaux). c) ANOVA.` }],
E: ['Lancer tous les tests possibles et garder ceux qui sont significatifs.', 'Commencer par les tests sans décrire.', 'Copier la sortie brute du logiciel dans le mémoire.'] },
m7: { et: 'G', S: [
['Un paragraphe, une idée', `Première phrase : l'idée. Phrases suivantes : la preuve (donnée ou source), puis l'explication. Dernière phrase : le lien avec la suite.
> Lourd : « Il est important de noter que l'on peut constater une certaine augmentation du nombre des élèves. »
> Clair : « Le nombre d'élèves augmente : 240 en 2022, 310 en 2025. »`],
['Se relire en trois passages', `- **Le fond** : chaque question a-t-elle sa réponse ?
- **Les phrases** : lisez à voix haute. Vous manquez d'air ? Coupez la phrase.
- **Les détails** : accords, sources, numéros de tableaux.
Faites un seul type de correction à la fois. Attendez une nuit entre l'écriture et la relecture.`]],
X: [{ q: 'Allégez : « Dans le cadre de la réalisation de la présente étude, nous avons procédé à l\'effectuation de 14 entretiens au niveau de la commune. »', g: ['Moins de quinze mots', 'Aucune information perdue'], c: `« Nous avons mené 14 entretiens dans la commune. »` }],
E: ['Écrire l\'introduction pendant deux mois et le reste en deux semaines.', 'Changer de mot pour la même idée : le lecteur croit que vous parlez d\'autre chose.', 'Corriger les fautes avant que le fond soit prêt.'] },
m8: { et: 'G', S: [
['Le contrôle avant dépôt', `- Chaque source citée est dans la liste, et chaque entrée de la liste est citée.
- Les citations exactes ont des guillemets et une page.
- Aucun nom de participant n'apparaît, ni dans le texte, ni dans les annexes, ni dans les propriétés du fichier.
- Les tableaux ont un numéro, un titre et une source.
- L'usage d'un assistant d'intelligence artificielle est déclaré si l'université le demande.`],
['Le plagiat sans le vouloir', `Il vient presque toujours de mauvaises notes : on copie un passage dans son cahier, puis on oublie que ce n'était pas à soi. Dans vos notes, mettez tout de suite des guillemets, l'auteur et la page.`]],
X: [{ q: 'Est-ce du plagiat ? a) Traduire un paragraphe anglais sans citer. b) Reprendre son propre devoir de l\'an dernier sans le dire. c) Écrire « l\'eau bout à 100 °C » sans source.', g: ['a) l\'idée vient d\'un autre', 'b) le lecteur croit que c\'est nouveau', 'c) tout le monde le sait'], c: `a) Oui. b) Oui, c'est de l'autoplagiat : demandez l'accord et signalez-le. c) Non, c'est une connaissance commune.` }],
E: ['Croire qu\'un logiciel anti-plagiat suffit.', 'Laisser un numéro de téléphone dans une annexe.', 'Découvrir les règles de l\'université la veille du dépôt.'] },
};

/* ---------- mise en page du texte ---------- */
const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const li = s => e(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,(]|$)/g, '$1<i>$2</i>').replace(/\[([^\]]+)\]\(((?:data|https:)[^)\s]+)\)/g, '<a href="$2" download>$1</a>');
function texte(t) {
  const L = t.split('\n'), H = []; let i = 0; const bloc = (c, f) => { const B = []; while (i < L.length && L[i].startsWith(c)) B.push(L[i++].slice(c.length)); H.push(f(B)) };
  while (i < L.length) { const s = L[i];
    if (s.startsWith('- ')) bloc('- ', B => '<ul>' + B.map(x => `<li>${li(x)}</li>`).join('') + '</ul>');
    else if (s.startsWith('|')) bloc('|', B => { const R = B.map(x => x.split('|').map(c => c.trim())), n = Math.max(...R.map(r => r.length)), c = (r, k) => Array.from({ length: n }, (_, j) => `<${k}>${li(r[j] || '')}</${k}>`).join(''); return `<div class="mo-t" tabindex="0" role="region" aria-label="Tableau"><table><thead><tr>${c(R[0], 'th')}</tr></thead><tbody>${R.slice(1).map(r => `<tr>${c(r, 'td')}</tr>`).join('')}</tbody></table></div>` });
    else if (s.startsWith('> ')) bloc('> ', B => `<div class="mo-x">${B.map(x => `<p>${li(x)}</p>`).join('')}</div>`);
    else if (s.startsWith('! ')) bloc('! ', B => `<div class="mo-a"><b>Attention.</b> ${B.map(li).join(' ')}</div>`);
    else { if (s.trim()) H.push(`<p>${li(s)}</p>`); i++ } }
  return H.join('');
}
/* l'ordre des réponses est mélangé une fois, toujours de la même façon : la bonne n'est pas toujours à la même place */
function melange(Q, id) { return Q.map(([q, C, b, x], k) => { let g = 7; for (const c of id + k + q) g = (g * 31 + c.charCodeAt(0)) >>> 0; const o = C.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { g = (g * 1103515245 + 12345) >>> 0; const j = (g >>> 16) % (i + 1); [o[i], o[j]] = [o[j], o[i]] } return [q, o.map(i => C[i]), o.indexOf(b), x] }) }
function assemble(base) {
  const M = {}; base.forEach(m => { M[m.id] = { ...m, ...P[m.id], L: m.L, min: m.min + 15, Q: melange(m.Q, m.id), S: [...m.L, ...P[m.id].S], base: 1 } });
  Object.entries(N).forEach(([id, m]) => { M[id] = { id, ...m, Q: melange(m.Q.map(([q, C, x]) => [q, C, 0, x]), id) } });
  return ORDRE.map(id => M[id]);
}
const juste = (x, v) => Math.abs(v - x.r) <= (x.tol || 0) + 1e-9;
return { ETAPES, assemble, texte, juste };
})();
