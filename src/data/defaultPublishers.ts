import {
  Livre,
  MaisonEdition,
  MaisonEditionCategorie,
} from '../types/library';

export const PUBLISHER_CATEGORIES: {
  id: 'tous' | MaisonEditionCategorie;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: 'tous',
    label: 'Toutes les maisons',
    shortLabel: 'Toutes',
    description: 'L’ensemble des maisons d’édition et labels de l’imaginaire répertoriés.',
  },
  {
    id: 'specialise',
    label: 'Imaginaire & Spécialisées',
    shortLabel: 'Imaginaire',
    description:
      'Éditeurs dédiés à la fantasy épique, historique, sombre, mythologique ou littéraire.',
  },
  {
    id: 'romantasy',
    label: 'Romantasy & New Adult',
    shortLabel: 'Romantasy',
    description:
      'Maisons phares de la romantasy, de la romance fantastique et des éditions collector.',
  },
  {
    id: 'jeunesse',
    label: 'Jeunesse & Young Adult',
    shortLabel: 'Young Adult',
    description:
      'Catalogues incontournables des sagas initiatiques, mondes magiques et fantasy YA.',
  },
  {
    id: 'generaliste',
    label: 'Grandes maisons & Poche',
    shortLabel: 'Grandes maisons',
    description:
      'Maisons historiques et labels grand format ou poche ouvrant la fantasy au plus grand nombre.',
  },
];

export const DEFAULT_PUBLISHERS: MaisonEdition[] = [
  {
    id: 'bragelonne',
    nom: 'Bragelonne',
    categorie: 'specialise',
    description:
      'Pilier historique de la fantasy francophone depuis l’an 2000, Bragelonne publie aussi bien les grands cycles d’heroic et d’epic fantasy que la fantasy sombre, la romantasy et les plumes francophones de premier plan.',
    labels: [
      {
        nom: 'Milady',
        description:
          'Label dédié à la fantasy accessible, à l’urban fantasy, à la bit-lit et à la romance paranormale, célèbre pour ses sagas cultes.',
      },
      {
        nom: 'Big Bang',
        description:
          'Collection dédiée à la littérature Young Adult, proposant des récits de fantasy, de fantastique et de science-fiction destinés aux adolescents et jeunes adultes.',
      },
      {
        nom: 'Castelmore',
        description:
          'Label jeunesse et young adult consacré aux romans d’aventure, aux mondes magiques et aux récits initiatiques.',
      },
      {
        nom: 'Hauteville',
        description:
          'Label du groupe Bragelonne dédié à la fiction contemporaine, aux récits d’imaginaire, au feel-good et à la romance.',
      },
    ],
    editeursAssocies: [
      'Bragelonne',
      'Milady',
      'Big Bang',
      'Castelmore',
      'Hauteville',
      'Éditions Hauteville',
      'Bragelonne Poche',
    ],
  },
  {
    id: 'de-saxus',
    nom: 'De Saxus',
    categorie: 'romantasy',
    description:
      'Maison incontournable de la fantasy contemporaine et de la romantasy, reconnue pour ses éditions reliées à jaspage soigné, ses grands succès internationaux et ses univers sombres ou mythologiques.',
    labels: [
      {
        nom: 'Sabran',
        description:
          'Label de fantasy adulte consacré aux réécritures, aux récits mythologiques ainsi qu’aux contes et légendes revisités.',
      },
      {
        nom: 'Ellipsis',
        description:
          'Label associé à De Saxus dédié aux récits de fiction contemporaine, young adult et d’imaginaire.',
      },
    ],
    editeursAssocies: [
      'De Saxus',
      'Éditions De Saxus',
      'Sabran',
      'Éditions Sabran',
      'Ellipsis',
      'Éditions Ellipsis',
    ],
  },
  {
    id: 'ronciere',
    nom: 'Roncière',
    categorie: 'romantasy',
    description:
      'Maison consacrée aux univers sombres, au folklore, à la dark fantasy, à la romantasy et aux récits aux accents mythologiques.',
    labels: [],
    editeursAssocies: ['Roncière', 'Éditions Roncière'],
  },
  {
    id: 'editions-bookmark',
    nom: 'Éditions Bookmark',
    categorie: 'romantasy',
    description:
      'Maison dynamique très présente dans l’imaginaire, l’urban fantasy et la romantasy, qui décline son catalogue en plusieurs labels allant du young adult aux romances surnaturelles adultes.',
    labels: [
      {
        nom: 'Teen Spirit',
        description:
          'Collection young adult dédiée à la fantasy adolescente, aux académies magiques et aux récits d’aventure.',
      },
      {
        nom: 'Infinity',
        description:
          'Label spécialisé en urban fantasy, romantasy adulte et récits surnaturels.',
      },
      {
        nom: 'MxM Bookmark',
        description:
          'Collection dédiée aux romances M/M, riche en sagas de fantasy, de bit-lit et d’univers fantastiques queer.',
      },
      {
        nom: 'Lost Kingdom',
        description:
          'Label tourné vers la fantasy épique, la romantasy sombre et les royaumes imaginaires en éditions soignées.',
      },
    ],
    editeursAssocies: [
      'Éditions Bookmark',
      'Bookmark',
      'Teen Spirit',
      'Infinity',
      'Collection Infinity',
      'MxM Bookmark',
      'Lost Kingdom',
    ],
  },
  {
    id: 'editions-olympe',
    nom: 'Éditions Olympe',
    categorie: 'romantasy',
    description:
      'Maison consacrée à la fantasy, à la romantasy et aux univers mythologiques, proposant principalement des traductions de sagas d’imaginaire.',
    labels: [],
    editeursAssocies: ['Éditions Olympe', 'Olympe'],
  },
  {
    id: 'lumen',
    nom: 'Lumen',
    categorie: 'jeunesse',
    description:
      'Maison spécialisée en littérature young adult et imaginaire, reconnue pour ses grandes sagas de fantasy.',
    labels: [],
    editeursAssocies: ['Lumen', 'Lumen Éditions', 'Éditions Lumen'],
  },
  {
    id: 'actusf',
    nom: 'ActuSF',
    categorie: 'specialise',
    description:
      'Maison indépendante de référence en littératures de l’imaginaire, mêlant fantasy, steampunk, mythologie, récits engagés et essais critiques, avec une grande attention portée aux auteurs francophones.',
    labels: [],
    editeursAssocies: ['ActuSF', 'Éditions ActuSF', 'Actusf'],
  },
  {
    id: 'la-martiniere',
    nom: 'La Martinière',
    categorie: 'jeunesse',
    description:
      'Catalogue majeur du roman ado, young adult et fiction, qui publie des romans de fantasy féerique, de dark academia, de romantasy et des récits fantastiques d’auteurs internationaux comme francophones.',
    labels: [
      {
        nom: 'La Martinière Fiction',
        description:
          'Branche fiction orientée grands adolescents et jeunes adultes, mêlant romantasy, suspense fantastique et récits sombres.',
      },
    ],
    editeursAssocies: [
      'La Martinière',
      'La Martinière Fiction',
      'La Martinière Jeunesse',
      'La Martinière Jeunesse / Fiction',
    ],
  },
  {
    id: 'rageot',
    nom: 'Rageot',
    categorie: 'jeunesse',
    description:
      'Maison emblématique de la littérature jeunesse et ado qui propose un catalogue riche en fantasy francophone, quêtes initiatiques, univers ensorcelés et romantasy young adult.',
    labels: [],
    editeursAssocies: ['Rageot', 'Rageot Éditeur'],
  },
  {
    id: 'gulf-stream-editeur',
    nom: 'Gulf Stream Éditeur',
    categorie: 'jeunesse',
    description:
      'Maison indépendante nantaise reconnue pour la qualité de sa fantasy jeunesse et young adult, valorisant fortement les plumes francophones et les univers originaux, poétiques ou engagés.',
    labels: [],
    editeursAssocies: ['Gulf Stream Éditeur', 'Gulf Stream'],
  },
  {
    id: 'hugo-publishing',
    nom: 'Hugo Publishing',
    categorie: 'romantasy',
    description:
      'Acteur majeur de la romance et de l’imaginaire contemporain, Hugo Publishing publie à travers ses différents labels des titres de romantasy, de fantasy Young Adult et de littérature contemporaine.',
    labels: [
      {
        nom: 'Hugo Romantasy',
        description:
          'Label adulte et New Adult consacré à la romantasy et aux univers de fantasy où la romance occupe une place centrale.',
      },
      {
        nom: 'Stardust',
        description:
          'Label Young Adult de Hugo Publishing consacré à la fantasy et au fantastique.',
      },
    ],
    editeursAssocies: [
      'Hugo Publishing',
      'Hugo Roman / Stardust',
      'Hugo Roman',
      'Stardust',
      'Hugo Stardust',
      'Hugo Romantasy',
      'Hugo New Romance',
      'Hugo Poche',
    ],
  },
  {
    id: 'mnemos',
    nom: 'Mnémos',
    categorie: 'specialise',
    description:
      'Maison indépendante fondatrice des littératures de l’imaginaire en France, célèbre pour sa fantasy exigeante, ses univers foisonnants, ses intégrales patrimoniales et son soutien historique aux auteurs francophones.',
    labels: [],
    editeursAssocies: ['Mnémos', 'Mnemos', 'Éditions Mnémos'],
  },
  {
    id: 'l-atalante',
    nom: "L'Atalante",
    categorie: 'specialise',
    description:
      'Éditeur indépendant emblématique basé à Nantes, réputé pour sa ligne éditoriale littéraire et audacieuse en fantasy, science-fiction et fantastique, avec des œuvres cultes et des voix francophones singulières.',
    labels: [],
    editeursAssocies: ["L'Atalante", 'L’Atalante', 'Atalante'],
  },
  {
    id: 'editions-du-chat-noir',
    nom: 'Éditions du Chat Noir',
    categorie: 'specialise',
    description:
      'Maison indépendante spécialisée dans le fantastique, la dark fantasy, le gothique et la fantasy onirique, offrant une place de choix aux plumes francophones et aux atmosphères envoûtantes.',
    labels: [],
    editeursAssocies: ['Éditions du Chat Noir', 'Chat Noir', 'Du Chat Noir'],
  },
  {
    id: 'plume-blanche',
    nom: 'Plume Blanche',
    categorie: 'specialise',
    description:
      'Maison indépendante consacrée aux littératures de l’imaginaire francophones : fantasy, romantasy, fantastique et steampunk.',
    labels: [],
    editeursAssocies: ['Plume Blanche', 'Plume Blanche Éditions', 'Éditions Plume Blanche'],
  },
  {
    id: 'rivka',
    nom: 'Rivka',
    categorie: 'jeunesse',
    description:
      'Maison dédiée à la littérature Young Adult d’imaginaire, mettant à l’honneur des univers fantastiques et de fantasy pour adolescents et jeunes adultes, où la romance n’est pas au premier plan.',
    labels: [],
    editeursAssocies: ['Rivka', 'Éditions Rivka', 'Rivka Éditions'],
  },
  {
    id: 'alter-real',
    nom: 'Alter Real',
    categorie: 'romantasy',
    description:
      'Maison indépendante spécialisée en urban fantasy, bit-lit, romantasy et romance paranormale, très appréciée pour ses héroïnes combatives et son catalogue francophone actif.',
    labels: [],
    editeursAssocies: ['Alter Real', 'Alter Real Éditions', 'Éditions Alter Real'],
  },
  {
    id: 'addictasy',
    nom: 'Addictasy',
    categorie: 'romantasy',
    description:
      'Label imaginaire consacré à la romantasy et à la fantasy, réunissant des auteurs francophones et des traductions.',
    labels: [],
    editeursAssocies: ['Addictasy', 'Éditions Addictasy'],
  },
  {
    id: 'bmr',
    nom: 'BMR',
    categorie: 'romantasy',
    description:
      'Maison d’édition du groupe Hachette dédiée à la romance contemporaine, dark, paranormale et à la romantasy, qui rassemble également ses labels d’imaginaire Yra et Ito.',
    labels: [
      {
        nom: 'Yra',
        description:
          'Label imaginaire de BMR dédié à la romantasy, à la fantasy sombre ou féerique et aux romances fantastiques.',
      },
      {
        nom: 'Ito',
        description:
          'Label poche de BMR, qui réédite en format poche des romances et des récits d’imaginaire.',
      },
    ],
    editeursAssocies: [
      'BMR',
      'Collection BMR',
      'Hachette BMR',
      'Yra',
      'Éditions Yra',
      'Yra (BMR)',
      'BMR (Yra)',
      'Ito',
      'Éditions Ito',
    ],
  },
  {
    id: 'j-ai-lu',
    nom: "J'ai Lu",
    categorie: 'generaliste',
    description:
      'Acteur historique du livre de poche en fantasy, romantasy et science-fiction, qui rend accessibles les grandes sagas de l’imaginaire.',
    labels: [],
    editeursAssocies: ["J'ai Lu", 'J’ai Lu'],
  },
  {
    id: 'calix',
    nom: 'Calix',
    categorie: 'romantasy',
    description:
      'Maison d’édition dédiée aux littératures de l’imaginaire et à la romantasy, créée conjointement par les maisons J’ai Lu et Pygmalion.',
    labels: [],
    editeursAssocies: ['Calix', 'Éditions Calix', "J'ai Lu / Calix"],
  },
  {
    id: 'pygmalion',
    nom: 'Pygmalion',
    categorie: 'generaliste',
    description:
      'Maison historique à l’origine de la publication française de cycles légendaires de high et d’epic fantasy, toujours présente sur les grandes sagas de fantasy médiévale et épique.',
    labels: [],
    editeursAssocies: ['Pygmalion', 'Éditions Pygmalion'],
  },
  {
    id: 'scrineo',
    nom: 'Scrineo',
    categorie: 'jeunesse',
    description:
      'Maison indépendante reconnue pour ses romans d’imaginaire, sa fantasy historique ou initiatique et sa mise en valeur constante d’auteurs francophones en jeunesse, young adult et adulte.',
    labels: [],
    editeursAssocies: ['Scrineo', 'Scrinéo', 'Éditions Scrineo'],
  },
  {
    id: 'leha-editions',
    nom: 'Leha Éditions',
    categorie: 'specialise',
    description:
      'Maison indépendante dédiée à la fantasy épique, sombre et de qualité littéraire, publiant aussi bien des sagas francophones ambitieuses que de grands noms de la fantasy anglo-saxonne.',
    labels: [],
    editeursAssocies: ['Leha Éditions', 'Éditions Leha', 'Leha'],
  },
  {
    id: 'argyll',
    nom: 'Argyll',
    categorie: 'specialise',
    description:
      'Maison indépendante rennaise à l’esthétique soignée, engagée dans une fantasy littéraire, poétique, étrange ou politique, où se croisent voix francophones et traductions exigeantes.',
    labels: [],
    editeursAssocies: ['Argyll', 'Éditions Argyll'],
  },
  {
    id: 'critic',
    nom: 'Critic',
    categorie: 'specialise',
    description:
      'Éditeur indépendant breton issu d’une librairie spécialisée, réputé pour ses romans de fantasy nerveuse, de space opera et d’imaginaire francophone à l’efficacité redoutable.',
    labels: [],
    editeursAssocies: ['Critic', 'Éditions Critic'],
  },
  {
    id: 'elixyria',
    nom: 'Elixyria',
    categorie: 'romantasy',
    description:
      'Maison indépendante dédiée à la fantasy, au fantastique et à la romance de l’imaginaire, mettant en avant de nombreuses plumes francophones et des univers magiques accessibles.',
    labels: [],
    editeursAssocies: ['Elixyria', 'Éditions Elixyria'],
  },
  {
    id: 'robert-laffont',
    nom: 'Robert Laffont',
    categorie: 'generaliste',
    description:
      'Grande maison d’édition généraliste historique qui accueille des romans d’imaginaire, de fantasy et de littérature de genre en grand format, et porte la célèbre Collection R consacrée au young adult et à la romantasy.',
    labels: [
      {
        nom: 'Collection R',
        description:
          'Collection phare de Robert Laffont consacrée au young adult et à l’imaginaire, célèbre pour ses best-sellers de fantasy, de dystopie et de romantasy aux univers marquants.',
      },
    ],
    editeursAssocies: [
      '=Robert Laffont',
      'Collection R',
      'Robert Laffont (Collection R)',
      'Robert Laffont (Collection R Jeunesse)',
      'Robert Laffont - Collection R',
    ],
  },
  {
    id: 'harpercollins',
    nom: 'HarperCollins',
    categorie: 'generaliste',
    description:
      'Grande maison d’édition internationale présente en littérature générale, romance et imaginaire, qui déploie notamment la romantasy, la dark fantasy et la fantasy contemporaine à travers son label &H.',
    labels: [
      {
        nom: '&H',
        description:
          'Label romance et romantasy de HarperCollins France, très actif sur la romantasy, la dark academia, la cozy fantasy et les plumes francophones comme internationales.',
      },
    ],
    editeursAssocies: ['HarperCollins', '=&H'],
  },
  {
    id: 'albin-michel',
    nom: 'Albin Michel',
    categorie: 'generaliste',
    description:
      'Grande maison d’édition généraliste historique dont le catalogue accueille des romans d’imaginaire, de fantasy et de fantastique en littérature générale comme en littérature jeunesse.',
    labels: [
      {
        nom: 'Albin Michel Jeunesse',
        description:
          'Département jeunesse et young adult d’Albin Michel, consacré aux récits d’aventure, aux mondes magiques et à la fantasy destinée aux adolescents et jeunes adultes.',
      },
    ],
    editeursAssocies: ['Albin Michel', 'Albin Michel Jeunesse', 'Éditions Albin Michel'],
  },
  {
    id: 'gallimard',
    nom: 'Gallimard',
    categorie: 'generaliste',
    description:
      'Grande maison d’édition historique dont le catalogue d’imaginaire s’illustre notamment en format poche à travers sa collection Folio Fantasy.',
    labels: [
      {
        nom: 'Folio Fantasy',
        description:
          'Collection poche de Gallimard consacrée aux grands classiques et aux œuvres majeures de la fantasy francophone et internationale.',
      },
    ],
    editeursAssocies: ['=Gallimard', 'Folio Fantasy', 'Gallimard, Folio Fantasy'],
  },
  {
    id: 'korrigan',
    nom: 'Korrigan',
    categorie: 'romantasy',
    description:
      'Maison spécialisée dans l’imaginaire et la romance rattachée au groupe City, très présente en romantasy, urban fantasy, high fantasy, dark fantasy et cosy fantasy, avec des sagas et des one-shots qui comptent parmi les plus représentés du catalogue.',
    labels: [],
    editeursAssocies: ['Korrigan', 'Éditions Korrigan'],
  },
  {
    id: 'hachette-romans',
    nom: 'Hachette Romans',
    categorie: 'jeunesse',
    description:
      'Label young adult et crossover d’Hachette, qui publie de grands titres de fantasy, de romantasy et de récits fantastiques contemporains destinés aux lecteurs adolescents et jeunes adultes.',
    labels: [
      {
        nom: 'Hachette Heroes',
        description:
          'Label d’Hachette dédié à la pop culture, aux licences cultes, aux univers fantastiques et aux romans d’imaginaire.',
      },
    ],
    editeursAssocies: ['Hachette Romans', 'Hachette Jeunesse', 'Hachette Heroes'],
  },
  {
    id: 'flammarion',
    nom: 'Flammarion',
    categorie: 'generaliste',
    description:
      'Grande maison généraliste dont les catalogues fiction et jeunesse accueillent des romans de fantasy, des réécritures de contes, des univers gothiques et des sagas d’imaginaire remarquées.',
    labels: [
      {
        nom: 'Flammarion Jeunesse',
        description:
          'Branche jeunesse et young adult publiant des séries de fantasy initiatique, de magie et d’aventures fantastiques.',
      },
    ],
    editeursAssocies: ['Flammarion', 'Flammarion Jeunesse', 'Éditions Flammarion'],
  },
  {
    id: 'pocket',
    nom: 'Pocket',
    categorie: 'generaliste',
    description:
      'Grande maison de poche incontournable en littératures de l’imaginaire, qui rend accessibles les romans de fantasy, de romantasy et de fantastique, aux côtés de son label jeunesse Pocket Jeunesse.',
    labels: [
      {
        nom: 'Pocket Jeunesse',
        description:
          'Label incontournable du catalogue jeunesse et young adult (PKJ), à l’origine de nombreuses grandes sagas de fantasy, de dystopie et de romantasy.',
      },
    ],
    editeursAssocies: ['Pocket', 'Pocket Jeunesse', 'PKJ'],
  },
  {
    id: 'le-livre-de-poche',
    nom: 'Le Livre de Poche',
    categorie: 'generaliste',
    description:
      'Maison de poche historique de référence, qui publie en format poche des œuvres de fantasy, de fantastique et de littératures de l’imaginaire, aux côtés de son label jeunesse Le Livre de Poche Jeunesse.',
    labels: [
      {
        nom: 'Le Livre de Poche Jeunesse',
        description:
          'Collection jeunesse et young adult du Livre de Poche consacrée aux sagas de fantasy, aux récits d’aventure et aux romans d’imaginaire.',
      },
    ],
    editeursAssocies: ['Le Livre de Poche', 'Le Livre de Poche Jeunesse'],
  },
  {
    id: 'gallimard-jeunesse',
    nom: 'Gallimard Jeunesse',
    categorie: 'jeunesse',
    description:
      'Département jeunesse et adolescent emblématique de la maison Gallimard, Gallimard Jeunesse publie des romans d’aventure, des mondes magiques et de grands cycles de fantasy francophones comme internationaux. Au catalogue Pick My Next Read, la maison s’illustre en Young Adult avec une dominante de High Fantasy et de Medieval Fantasy aux ambiances épiques, autour de sagas marquantes comme « La Passe-miroir » ou « Le Clan des Otori ». On y retrouve particulièrement les tropes Found Family, Forbidden Love, Slow Burn et Morally Grey.',
    labels: [],
    editeursAssocies: ['=Gallimard Jeunesse'],
  },
  {
    id: 'bayard-jeunesse',
    nom: 'Bayard Jeunesse',
    categorie: 'jeunesse',
    description:
      'Acteur majeur de l’édition jeunesse et adolescente, Bayard Jeunesse accorde une large place aux romans d’imaginaire, aux univers ensorcelés et aux sagas young adult venues de la scène internationale. Dans le catalogue Pick My Next Read, sa sélection est très majoritairement orientée Romantasy Young Adult, portée par des cycles comme « Caraval » ou « Twin Crowns ». Les récits y privilégient le Forbidden Love, le Slow Burn et l’Enemies to Lovers, dans des atmosphères épiques, féeriques ou hivernales.',
    labels: [],
    editeursAssocies: ['=Bayard Jeunesse'],
  },
  {
    id: 'casterman',
    nom: 'Casterman',
    categorie: 'jeunesse',
    description:
      'Maison franco-belge historique reconnue pour la bande dessinée comme pour la littérature jeunesse et ado, Casterman développe un catalogue de romans d’imaginaire mêlant aventures fantastiques, complots de cour et récits initiatiques. Sur Pick My Next Read, elle est principalement présente en High Fantasy, Low Fantasy et Romantasy, surtout en Young Adult, à travers des séries comme « Souveraines », « Halfling » ou « L’Archipel des Dieux ». Ses titres mettent volontiers en avant des personnages Morally Grey, du Slow Burn, du Found Family et des dynamiques Enemies to Lovers.',
    labels: [],
    editeursAssocies: ['=Casterman'],
  },
  {
    id: 'consequences-editions',
    nom: 'Conséquences Éditions',
    categorie: 'romantasy',
    description:
      'Maison d’édition indépendante française dédiée aux littératures de l’imaginaire, Conséquences Éditions défend des univers originaux et des plumes francophones à travers un catalogue sélectif aux éditions soignées. Au catalogue Pick My Next Read, elle représente exclusivement la fantasy francophone, majoritairement adulte, en Urban Fantasy, High Fantasy et Dark Fantasy (notamment « La Brigade du Surnaturel » ou « Le Chant de l’hiver »). Ses romans explorent fréquemment l’Enemies to Lovers, la Forced Proximity et les personnages Morally Grey.',
    labels: [],
    editeursAssocies: ['=Conséquences Éditions'],
  },
  {
    id: 'chatterley',
    nom: 'Chatterley',
    categorie: 'romantasy',
    description:
      'Maison du groupe Editis dédiée à la romance adulte sous toutes ses formes, Chatterley accorde une place importante à la romantasy à travers des traductions internationales remarquées. Dans le catalogue Pick My Next Read, sa présence est entièrement consacrée à la Romantasy adulte, portée par les cycles « The Four Winds » et « The Wolf King ». On y retrouve surtout la Forced Proximity, le Slow Burn, l’Arranged Marriage, l’Enemies to Lovers et la réécriture de conte, souvent teintés de mythologie grecque.',
    labels: [],
    editeursAssocies: ['=Chatterley'],
  },
  {
    id: 'nathan',
    nom: 'Nathan',
    categorie: 'jeunesse',
    description:
      'Grande maison d’édition française ancrée dans l’éducation et la littérature jeunesse, Nathan publie également des sagas young adult ambitieuses ouvrant la fantasy à des imaginaires variés. Sur Pick My Next Read, son catalogue se concentre sur la High Fantasy et la Romantasy Young Adult à grand souffle épique, avec des séries comme « De sang et de rage » ou « Les Douze d’Aritsar ». Les intrigues y mêlent volontiers Forbidden Love, Slow Burn et Enemies to Lovers.',
    labels: [],
    editeursAssocies: ['=Nathan'],
  },
  {
    id: 'plumes-du-web',
    nom: 'Plumes du Web',
    categorie: 'romantasy',
    description:
      'Maison indépendante française spécialisée dans l’édition d’auteurs révélés sur le web, Plumes du Web publie de la romance, de la romantasy et des littératures de l’imaginaire pour un public young adult et adulte. Au catalogue Pick My Next Read, elle rassemble des plumes francophones adultes tournées vers la Romantasy et l’Urban Fantasy, comme « La Prophétie du chaos » ou « Sainte Terreur ». Ses titres font la part belle au Slow Burn, à l’Enemies to Lovers et à la Forced Proximity.',
    labels: [],
    editeursAssocies: ['=Plumes du Web'],
  },
  {
    id: 'editions-le-heron-d-argent',
    nom: "Éditions Le Héron d'Argent",
    categorie: 'specialise',
    description:
      'Maison d’édition indépendante française réputée pour ses beaux livres d’imaginaire, ses contes illustrés et ses finitions collector, Les Éditions Le Héron d’Argent défendent la création francophone en fantasy et fantastique. Dans le catalogue Pick My Next Read, elle propose des romans adultes francophones mêlant Dark Fantasy, High Fantasy et Low Fantasy, tels que « Harmonia aux Yeux d’Hiver » ou « Le Dernier Chant d’une Sirène ». On y croise des ambiances hivernales et féeriques, ainsi que des réécritures de contes.',
    labels: [],
    editeursAssocies: ["=Éditions Le Héron d'Argent"],
  },
  {
    id: 'michel-lafon',
    nom: 'Michel Lafon',
    categorie: 'generaliste',
    description:
      'Maison d’édition généraliste indépendante présente en littérature grand public, essais et romans jeunesse, Michel Lafon accueille ponctuellement des sagas d’imaginaire et de fantasy destinées au lectorat adolescent et jeune adulte. Sur Pick My Next Read, elle figure en Low Fantasy Young Adult francophone à travers la trilogie « De sang, d’écume et de glace ». Le catalogue y met en avant une ambiance maritime et un récit porté par le Slow Burn.',
    labels: [],
    editeursAssocies: ['=Michel Lafon'],
  },
  {
    id: 'verso',
    nom: 'Verso',
    categorie: 'specialise',
    description:
      'Label grand public des Éditions du Seuil dédié au romanesque et aux littératures de genre, Verso publie de la fantasy, du suspense et de grandes fictions narratives françaises comme étrangères. Au catalogue Pick My Next Read, il est représenté en fantasy adulte — Low Fantasy et High Fantasy — notamment avec les romans « Practical Magic » et « Cursed Covenant, tome 1 : Blood Bound ». Ses titres associent le Found Family à des atmosphères automnales, botaniques et cozy, ou plus épiques.',
    labels: [],
    editeursAssocies: ['=Verso'],
  },
  {
    id: 'auzou',
    nom: 'Auzou',
    categorie: 'jeunesse',
    description:
      'Maison d’édition française indépendante spécialisée dans la littérature jeunesse et les romans pour adolescents, Auzou publie aussi bien des albums et documentaires que des récits d’aventure et d’imaginaire. Sur Pick My Next Read, elle est représentée en Low Fantasy Young Adult francophone avec « Le Chant de l’écume ». Ce titre met en avant une ambiance maritime et le trope Found Family.',
    labels: [],
    editeursAssocies: ['=Auzou'],
  },
  {
    id: 'fleuve-editions',
    nom: 'Fleuve Éditions',
    categorie: 'generaliste',
    description:
      'Héritière de l’historique Fleuve Noir et rattachée au groupe Editis, Fleuve Éditions publie de la littérature générale, du thriller et des littératures de l’imaginaire, notamment à travers son label Outre Fleuve. Dans le catalogue Pick My Next Read, la maison est représentée en Epic Fantasy adulte avec « La Dynastie Dent-de-Lion, tome 1 : La Grâce des rois ». On y retrouve une fresque à l’ambiance épique peuplée de personnages Morally Grey.',
    labels: [],
    editeursAssocies: ['=Fleuve Éditions'],
  },
  {
    id: 'l-ecole-des-loisirs',
    nom: "L'École des loisirs",
    categorie: 'jeunesse',
    description:
      'Maison indépendante incontournable de la littérature jeunesse et adolescente en France, L’École des loisirs privilégie des voix d’auteurs singulières, de l’album au roman young adult. Au catalogue Pick My Next Read, elle apparaît en Urban Fantasy Young Adult avec « Akata Witch, tome 1 ». Ce récit initiatique s’articule notamment autour du trope Found Family.',
    labels: [],
    editeursAssocies: ["=L'École des loisirs"],
  },
  {
    id: 'milan',
    nom: 'Milan',
    categorie: 'jeunesse',
    description:
      'Maison d’édition jeunesse toulousaine du groupe Bayard, Milan publie des romans pour enfants, adolescents et jeunes adultes, dont des fictions fantastiques et de la fantasy YA. Sur Pick My Next Read, elle est représentée en Romantasy Young Adult avec « A Fate so Cold ». Ce roman mêle ambiances hivernale et Dark Academia aux tropes Enemies to Lovers, Forced Proximity, Slow Burn et Morally Grey.',
    labels: [],
    editeursAssocies: ['=Milan'],
  },
  {
    id: 'nisha-et-caetera',
    nom: 'Nisha et caetera',
    categorie: 'romantasy',
    description:
      'Maison d’édition française rattachée aux Éditions de l’Opportun, Nisha et caetera se consacre à la romance contemporaine, à la romantasy et à la fantasy, avec une prédilection pour les intrigues rythmées et les personnages marquants. Dans le catalogue Pick My Next Read, elle est représentée en Romantasy adulte francophone avec « Inferia ». On y retrouve les tropes Enemies to Lovers, Forced Proximity et Forbidden Love.',
    labels: [],
    editeursAssocies: ['=Nisha et caetera'],
  },
  {
    id: 'rivages',
    nom: 'Rivages',
    categorie: 'generaliste',
    description:
      'Maison d’édition de littérature générale et de roman noir au sein de Payot & Rivages, Rivages explore également la fantasy, le fantastique et la science-fiction à travers sa collection Rivages/imaginaire. Au catalogue Pick My Next Read, elle est représentée en Epic Fantasy adulte avec « Le Brasier, tome 1 : La Rage des dragons ». Ce titre associe souffle épique et protagonistes Morally Grey.',
    labels: [],
    editeursAssocies: ['=Rivages'],
  },
  {
    id: 'slalom',
    nom: 'Slalom',
    categorie: 'jeunesse',
    description:
      'Maison jeunesse et young adult du groupe Editis, Slalom propose un catalogue éclectique pour les lecteurs adolescents mêlant contemporain, romance, suspense et littératures de l’imaginaire. Sur Pick My Next Read, elle est représentée en High Fantasy Young Adult avec « Skysong ». Ce roman marie une ambiance féerique au trope Réécriture de conte.',
    labels: [],
    editeursAssocies: ['=Slalom'],
  },
];

function normalizePublisherString(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’'`]/g, "'")
    .toLowerCase()
    .replace(/[^a-z0-9'&]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Returns every normalized search/match term belonging to a publisher
 * (its main name, all its labels, and any explicit associated aliases).
 */
export function getPublisherMatchTerms(publisher: MaisonEdition): string[] {
  const seen = new Set<string>();
  const terms: string[] = [];

  // Process explicit editeursAssocies first so exact-match prefixes (e.g. "=Gallimard", "=&H")
  // take precedence over bare publisher.nom / label.nom.
  const candidates = [
    ...(publisher.editeursAssocies ?? []),
    publisher.nom,
    ...publisher.labels.map((l) => l.nom),
  ];

  for (const raw of candidates) {
    const cleaned = raw.trim();
    if (!cleaned) continue;
    const base = cleaned.startsWith('=') ? cleaned.slice(1) : cleaned;
    const norm = normalizePublisherString(base);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    terms.push(cleaned);
  }

  return terms;
}

/**
 * Matches a book's `editeur` string against a single publisher/label term.
 * Prefixing a term with `=` enforces exact normalized equality (used for
 * auto-generated catalog publishers so e.g. "Pocket" never absorbs
 * "Pocket Jeunesse"). Otherwise uses word-boundary matching so short names
 * like "Pal" or "Yra" never trigger false positives on unrelated words.
 */
export function matchesPublisherTerm(bookEditeur: string, term: string): boolean {
  const normBook = normalizePublisherString(bookEditeur);
  if (!normBook || !term) return false;

  if (term.startsWith('=')) {
    const exactTerm = normalizePublisherString(term.slice(1));
    return Boolean(exactTerm && normBook === exactTerm);
  }

  const normTerm = normalizePublisherString(term);
  if (!normTerm) return false;
  if (normBook === normTerm) return true;

  // Allow whole-phrase match bounded by start/end or whitespace
  const pattern = new RegExp(`(?:^|\\s)${escapeRegex(normTerm)}(?:\\s|$)`);
  if (pattern.test(normBook)) return true;

  // Also handle "l'atalante" vs "atalante" if apostrophe differs
  const bookNoApos = normBook.replace(/'/g, ' ').replace(/\s+/g, ' ').trim();
  const termNoApos = normTerm.replace(/'/g, ' ').replace(/\s+/g, ' ').trim();
  if (bookNoApos === termNoApos) return true;
  if (termNoApos.length >= 4) {
    const relaxedPattern = new RegExp(`(?:^|\\s)${escapeRegex(termNoApos)}(?:\\s|$)`);
    if (relaxedPattern.test(bookNoApos)) return true;
  }

  return false;
}

export function matchesAnyPublisherTerm(bookEditeur: string, terms: string[]): boolean {
  if (terms.length === 0) return true;
  return terms.some((term) => matchesPublisherTerm(bookEditeur, term));
}

export function matchesPublisher(bookEditeur: string, publisher: MaisonEdition): boolean {
  return matchesAnyPublisherTerm(bookEditeur, getPublisherMatchTerms(publisher));
}

export function countBooksForPublisher(
  livres: Livre[],
  publisher: MaisonEdition,
): number {
  const terms = getPublisherMatchTerms(publisher);
  let count = 0;
  for (const livre of livres) {
    if (matchesAnyPublisherTerm(livre.editeur, terms)) {
      count += 1;
    }
  }
  return count;
}

export interface CatalogPublisherLabelEntry {
  nom: string;
  description: string;
  count: number;
  matchTerms: string[];
}

export interface CatalogPublisherEntry {
  publisher: MaisonEdition;
  count: number;
  matchTerms: string[];
  labelEntries: CatalogPublisherLabelEntry[];
  isAutoGenerated: boolean;
  topGenres: string[];
}

const CANONICAL_HOUSE_BY_ID = new Map<string, MaisonEdition>(
  DEFAULT_PUBLISHERS.map((p) => [p.id, p]),
);

const CANONICAL_OVERRIDES: {id: string; matchNorms: string[]}[] = [
  {id: 'bragelonne', matchNorms: ['bragelonne']},
  {id: 'de-saxus', matchNorms: ['de saxus']},
  {id: 'ronciere', matchNorms: ['ronciere']},
  {id: 'bmr', matchNorms: ['bmr', 'yra bmr', 'bmr yra']},
  {id: 'hachette-romans', matchNorms: ['hachette romans']},
  {id: 'mnemos', matchNorms: ['mnemos']},
  {
    id: 'la-martiniere',
    matchNorms: ['la martiniere', 'la martiniere jeunesse fiction'],
  },
  {
    id: 'hugo-publishing',
    matchNorms: ['hugo publishing', 'hugo roman stardust'],
  },
  {id: 'robert-laffont', matchNorms: ['robert laffont']},
  {id: 'harpercollins', matchNorms: ['harpercollins']},
  {id: 'albin-michel', matchNorms: ['albin michel']},
  {id: 'pocket', matchNorms: ['pocket']},
  {id: 'le-livre-de-poche', matchNorms: ['le livre de poche']},
  {id: 'gallimard', matchNorms: ['gallimard', 'gallimard folio fantasy']},
  {id: 'korrigan', matchNorms: ['korrigan']},
  {id: 'gallimard-jeunesse', matchNorms: ['gallimard jeunesse']},
  {id: 'bayard-jeunesse', matchNorms: ['bayard jeunesse']},
  {id: 'casterman', matchNorms: ['casterman']},
  {id: 'consequences-editions', matchNorms: ['consequences editions']},
  {id: 'chatterley', matchNorms: ['chatterley']},
  {id: 'nathan', matchNorms: ['nathan']},
  {id: 'plumes-du-web', matchNorms: ['plumes du web']},
  {id: 'editions-le-heron-d-argent', matchNorms: ["editions le heron d'argent"]},
  {id: 'michel-lafon', matchNorms: ['michel lafon']},
  {id: 'verso', matchNorms: ['verso']},
  {id: 'auzou', matchNorms: ['auzou']},
  {id: 'fleuve-editions', matchNorms: ['fleuve editions']},
  {id: 'l-ecole-des-loisirs', matchNorms: ["l'ecole des loisirs"]},
  {id: 'milan', matchNorms: ['milan']},
  {id: 'nisha-et-caetera', matchNorms: ['nisha et caetera']},
  {id: 'rivages', matchNorms: ['rivages']},
  {id: 'slalom', matchNorms: ['slalom']},
];

const ABSORBED_STANDALONE_LABEL_NORMS = new Set([
  'hauteville',
  'editions hauteville',
  'yra',
  'ito',
  'bmr yra',
  'yra bmr',
  'hachette heroes',
  'collection r',
  '&h',
  'albin michel jeunesse',
  'pocket jeunesse',
  'pkj',
  'le livre de poche jeunesse',
  'ellipsis',
  'la martiniere jeunesse',
  'la martiniere fiction',
  'folio fantasy',
  'gallimard folio fantasy',
  'hugo roman',
]);

/**
 * Publishers masked ONLY from the Maisons d'édition page (their books remain
 * untouched in bibliotheque.json, catalogue, search, and detail pages).
 */
export const HIDDEN_PUBLISHER_PAGE_NORMS = new Set([
  'auto edition',
  'editions elysande',
  'komogi',
  'happily ever after',
  'elder craft',
  'luzerne rousse',
  'pal',
  'editions pal',
]);

/**
 * Front-end publisher hierarchy normalization (without touching bibliotheque.json):
 * - Applies canonical parent/label groupings, renamings, categories and descriptions.
 * - Prevents absorbed labels from appearing as separate standalone houses.
 */
export function normalizePublisherHierarchy(
  publishers: MaisonEdition[],
): MaisonEdition[] {
  const result: MaisonEdition[] = [];
  const emittedCanonicalIds = new Set<string>();

  for (const house of publishers) {
    const normId = normalizePublisherString(house.id);
    const normName = normalizePublisherString(house.nom);

    const override = CANONICAL_OVERRIDES.find(
      (entry) =>
        entry.matchNorms.includes(normId) || entry.matchNorms.includes(normName),
    );
    if (override) {
      if (!emittedCanonicalIds.has(override.id)) {
        const canonical = CANONICAL_HOUSE_BY_ID.get(override.id);
        if (canonical) {
          result.push(canonical);
          emittedCanonicalIds.add(override.id);
        }
      }
      continue;
    }

    if (
      ABSORBED_STANDALONE_LABEL_NORMS.has(normName) ||
      ABSORBED_STANDALONE_LABEL_NORMS.has(normId)
    ) {
      continue;
    }

    result.push(house);
  }

  for (const override of CANONICAL_OVERRIDES) {
    if (!emittedCanonicalIds.has(override.id)) {
      const canonical = CANONICAL_HOUSE_BY_ID.get(override.id);
      if (canonical) {
        result.push(canonical);
        emittedCanonicalIds.add(override.id);
      }
    }
  }

  return result;
}

const LABEL_EXTRA_ALIASES: Record<string, string[]> = {
  hauteville: ['Hauteville', 'Éditions Hauteville'],
  yra: ['Yra', 'Éditions Yra', 'Yra (BMR)', 'BMR (Yra)'],
  ito: ['Ito', 'Éditions Ito'],
  'hachette heroes': ['Hachette Heroes'],
  sabran: ['Sabran', 'Éditions Sabran'],
  ellipsis: ['Ellipsis', 'Éditions Ellipsis'],
  ronciere: ['Roncière', 'Éditions Roncière'],
  stardust: ['Stardust', 'Hugo Stardust'],
  'hugo romantasy': ['Hugo Romantasy', 'Hugo Roman'],
  infinity: ['Infinity', 'Collection Infinity'],
  'collection r': [
    'Collection R',
    'Robert Laffont (Collection R)',
    'Robert Laffont (Collection R Jeunesse)',
    'Robert Laffont - Collection R',
  ],
  '&h': ['=&H'],
  'albin michel jeunesse': ['Albin Michel Jeunesse'],
  'pocket jeunesse': ['Pocket Jeunesse', 'PKJ'],
  'le livre de poche jeunesse': ['Le Livre de Poche Jeunesse'],
  'la martiniere fiction': ['La Martinière Fiction'],
  'folio fantasy': ['Folio Fantasy', 'Gallimard, Folio Fantasy'],
};

export function getLabelMatchTerms(labelNom: string): string[] {
  const norm = normalizePublisherString(labelNom);
  const aliases = LABEL_EXTRA_ALIASES[norm];
  if (aliases && aliases.length > 0) {
    return aliases;
  }
  const cleaned = labelNom.trim();
  return cleaned ? [cleaned] : [];
}

/**
 * Resolves a publisher OR label name (e.g. from URL ?editeur=...) into its
 * canonical display name and catalogue match terms.
 */
export function resolvePublisherFilterTerms(
  editeurNom: string,
  publishers: MaisonEdition[],
): {nom: string; terms: string[]} {
  const normalizedHouses = normalizePublisherHierarchy(publishers);
  const targetNorm = normalizePublisherString(editeurNom);

  const matchedHouse = normalizedHouses.find(
    (m) =>
      normalizePublisherString(m.id) === targetNorm ||
      normalizePublisherString(m.nom) === targetNorm,
  );
  if (matchedHouse) {
    return {
      nom: matchedHouse.nom,
      terms: getPublisherMatchTerms(matchedHouse),
    };
  }

  for (const house of normalizedHouses) {
    const matchedLabel = house.labels.find(
      (label) => normalizePublisherString(label.nom) === targetNorm,
    );
    if (matchedLabel) {
      return {
        nom: matchedLabel.nom,
        terms: getLabelMatchTerms(matchedLabel.nom),
      };
    }
  }

  return {
    nom: editeurNom.trim(),
    terms: [`=${editeurNom.trim()}`],
  };
}

function collectTopGenres(books: Livre[], limit = 3): string[] {
  const genreCounts = new Map<string, number>();
  for (const book of books) {
    const g = (book.genrePrincipal || '').trim();
    if (!g) continue;
    genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
  }
  return Array.from(genreCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fr', {sensitivity: 'base'}))
    .slice(0, limit)
    .map(([genre]) => genre);
}

function inferPublisherCategory(nom: string, books: Livre[]): MaisonEditionCategorie {
  const normName = normalizePublisherString(nom);
  if (
    /\b(jeunesse|ado|loisirs|milan|bayard|casterman|nathan|auzou|slalom)\b/.test(
      normName,
    )
  ) {
    return 'jeunesse';
  }
  if (
    /\b(poche|folio|laffont|albin michel|harpercollins|fleuve|rivages|michel lafon)\b/.test(
      normName,
    )
  ) {
    return 'generaliste';
  }

  let yaCount = 0;
  let romantasyCount = 0;
  for (const book of books) {
    const publicCible = normalizePublisherString(
      book.infosComplementaires?.publicCible || '',
    );
    const hasYaTag = (book.tags ?? []).some(
      (t) => normalizePublisherString(t) === 'young adult',
    );
    if (publicCible.includes('young adult') || hasYaTag) {
      yaCount += 1;
    }
    const genreNorm = normalizePublisherString(book.genrePrincipal || '');
    const hasRomantasyTag = (book.tags ?? []).some(
      (t) => normalizePublisherString(t) === 'romantasy',
    );
    if (genreNorm === 'romantasy' || hasRomantasyTag) {
      romantasyCount += 1;
    }
  }

  if (books.length > 0 && yaCount / books.length >= 0.6) {
    return 'jeunesse';
  }
  if (books.length > 0 && romantasyCount / books.length >= 0.45) {
    return 'romantasy';
  }
  return 'specialise';
}

/**
 * Generates the live list of publishers strictly from the catalog books:
 * - Preserves editorial descriptions, labels and groupings from `catalogMetadata`
 *   ONLY for houses that have at least 1 book in `livres` (never displays 0-book houses).
 * - Automatically creates publisher entries for every remaining `editeur` found in
 *   `livres` (e.g. Korrigan), with exact book counts and exact match terms.
 * - Sorts all publishers strictly descending by book count, then alphabetically.
 */
export function buildCatalogPublishers(
  livres: Livre[],
  catalogMetadata: MaisonEdition[],
): CatalogPublisherEntry[] {
  const normalizedMetadata = normalizePublisherHierarchy(catalogMetadata);
  const entries: CatalogPublisherEntry[] = [];
  const coveredBookIds = new Set<string>();
  const usedIds = new Set<string>();

  for (const house of normalizedMetadata) {
    const terms = getPublisherMatchTerms(house);
    const matchedBooks: Livre[] = [];
    for (const livre of livres) {
      if (matchesAnyPublisherTerm(livre.editeur, terms)) {
        matchedBooks.push(livre);
      }
    }
    if (matchedBooks.length === 0) continue;

    for (const book of matchedBooks) {
      coveredBookIds.add(book.id);
    }
    usedIds.add(house.id);

    const labelEntries: CatalogPublisherLabelEntry[] = house.labels
      .map((label) => {
        const labelTerms = getLabelMatchTerms(label.nom);
        let labelCount = 0;
        for (const book of matchedBooks) {
          if (matchesAnyPublisherTerm(book.editeur, labelTerms)) {
            labelCount += 1;
          }
        }
        return {
          nom: label.nom,
          description: label.description,
          count: labelCount,
          matchTerms: labelTerms,
        };
      })
      .filter((label) => label.count > 0)
      .sort(
        (a, b) =>
          b.count - a.count ||
          a.nom.localeCompare(b.nom, 'fr', {sensitivity: 'base'}),
      );

    entries.push({
      publisher: house,
      count: matchedBooks.length,
      matchTerms: terms,
      labelEntries,
      isAutoGenerated: false,
      topGenres: collectTopGenres(matchedBooks),
    });
  }

  // Group all remaining books by normalized publisher name
  const remainingGroups = new Map<
    string,
    {books: Livre[]; labelCounts: Map<string, number>}
  >();

  for (const livre of livres) {
    if (coveredBookIds.has(livre.id)) continue;
    const rawEditeur = (livre.editeur || '').trim();
    if (!rawEditeur) continue;
    const norm = normalizePublisherString(rawEditeur);
    if (!norm) continue;

    let group = remainingGroups.get(norm);
    if (!group) {
      group = {books: [], labelCounts: new Map()};
      remainingGroups.set(norm, group);
    }
    group.books.push(livre);
    group.labelCounts.set(rawEditeur, (group.labelCounts.get(rawEditeur) ?? 0) + 1);
  }

  for (const [norm, group] of remainingGroups.entries()) {
    if (HIDDEN_PUBLISHER_PAGE_NORMS.has(norm)) {
      continue;
    }

    const bestName = Array.from(group.labelCounts.entries()).sort(
      (a, b) =>
        b[1] - a[1] || a[0].localeCompare(b[0], 'fr', {sensitivity: 'base'}),
    )[0][0];

    const baseId =
      norm.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'editeur';
    let uniqueId = baseId;
    let suffix = 2;
    while (usedIds.has(uniqueId)) {
      uniqueId = `${baseId}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(uniqueId);

    const publisher: MaisonEdition = {
      id: uniqueId,
      nom: bestName,
      categorie: inferPublisherCategory(bestName, group.books),
      description: '',
      labels: [],
      editeursAssocies: [bestName],
    };

    entries.push({
      publisher,
      count: group.books.length,
      matchTerms: [`=${bestName}`],
      labelEntries: [],
      isAutoGenerated: true,
      topGenres: collectTopGenres(group.books),
    });
  }

  return entries.sort(
    (a, b) =>
      b.count - a.count ||
      a.publisher.nom.localeCompare(b.publisher.nom, 'fr', {sensitivity: 'base'}),
  );
}

export function sanitizePublisher(raw: Partial<MaisonEdition>, idx = 0): MaisonEdition {
  const nom = typeof raw.nom === 'string' && raw.nom.trim() ? raw.nom.trim() : `Éditeur ${idx + 1}`;
  const validCategories: MaisonEditionCategorie[] = [
    'specialise',
    'romantasy',
    'jeunesse',
    'generaliste',
  ];
  const categorie: MaisonEditionCategorie =
    raw.categorie && validCategories.includes(raw.categorie)
      ? raw.categorie
      : 'specialise';

  const id =
    typeof raw.id === 'string' && raw.id.trim()
      ? raw.id.trim()
      : normalizePublisherString(nom)
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || `editeur-${idx + 1}`;

  const labels = Array.isArray(raw.labels)
    ? raw.labels
        .filter((item): item is {nom: string; description: string} =>
          Boolean(item && typeof item === 'object' && typeof item.nom === 'string' && item.nom.trim()),
        )
        .map((item) => ({
          nom: item.nom.trim(),
          description: typeof item.description === 'string' ? item.description.trim() : '',
        }))
    : [];

  const editeursAssocies = Array.isArray(raw.editeursAssocies)
    ? Array.from(
        new Set(
          raw.editeursAssocies
            .map((item) => String(item).trim())
            .filter(Boolean),
        ),
      )
    : undefined;

  return {
    id,
    nom,
    categorie,
    description: typeof raw.description === 'string' ? raw.description.trim() : '',
    labels,
    ...(editeursAssocies && editeursAssocies.length > 0 ? {editeursAssocies} : {}),
  };
}
