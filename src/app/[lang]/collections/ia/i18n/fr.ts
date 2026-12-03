import type { HallDocument } from "@/components/exhibition/types";

/**
 * Salle 1 — Intelligence artificielle (français), version validée.
 * Généré mot pour mot depuis le fichier de contenu
 * Museum2046-Approved-Content/salle1-expositions-final.md, dans sa propre
 * structure (ses titres de parties tels quels). Ne pas réécrire à la main :
 * modifier le fichier source, puis régénérer.
 */
const fr = {
  "exhibits": [
    {
      "id": "expo-1-1",
      "number": "1.1",
      "title": "ImageNet, la bibliothèque qui a appris aux machines à voir",
      "meta": "Innovation · 2006–2010 · Princeton (États-Unis)",
      "sections": [
        {
          "title": "Introduction",
          "blocks": [
            {
              "p": "Avant qu'une machine sache reconnaître un chat, il fallait lui en montrer beaucoup. ImageNet est née d'une idée simple : rassembler assez d'images pour qu'un ordinateur puisse apprendre à voir."
            }
          ]
        },
        {
          "title": "L'histoire",
          "blocks": [
            {
              "p": "En 2006, la chercheuse Fei-Fei Li commence à imaginer une immense base d'images classées par thème. À Princeton, elle réunit une équipe autour de ce projet. Les catégories suivent WordNet, un grand dictionnaire où les mots sont rangés du plus général au plus précis."
            },
            {
              "p": "Le problème, c'est le volume : personne ne peut trier seul des millions de photos. L'équipe confie donc le tri à des volontaires rémunérés, sur la plateforme Amazon Mechanical Turk. De juillet 2008 à avril 2010, environ 49 000 personnes de 167 pays examinent plus de 160 millions d'images candidates."
            },
            {
              "p": "Le projet est présenté en 2009, lors d'un congrès de vision par ordinateur. En 2010, la base dépasse 14 millions d'images annotées. La même année naît un concours annuel, le « défi ImageNet », qui permet aux équipes du monde entier de comparer leurs programmes."
            }
          ]
        },
        {
          "title": "Les personnes",
          "blocks": [
            {
              "list": [
                "Fei-Fei Li, à l'origine du projet.",
                "Jia Deng, premier auteur de l'article de 2009, et l'équipe de Princeton.",
                "Les dizaines de milliers d'anonymes qui ont étiqueté les images."
              ]
            }
          ]
        },
        {
          "title": "Repères",
          "blocks": [
            {
              "table": {
                "head": [
                  "Date",
                  "Événement",
                  "Chiffres"
                ],
                "rows": [
                  [
                    "2006",
                    "Début de l'idée",
                    ""
                  ],
                  [
                    "2009",
                    "Premier article",
                    "3,2 millions d'images, 5 247 catégories"
                  ],
                  [
                    "2010",
                    "Base presque complète",
                    "plus de 14 millions d'images annotées"
                  ],
                  [
                    "2010",
                    "Premier défi ImageNet",
                    "1 000 catégories, environ 1,2 million d'images"
                  ]
                ]
              }
            }
          ]
        },
        {
          "title": "Pourquoi c'est important",
          "blocks": [
            {
              "p": "ImageNet a montré que les données comptent autant que les programmes. Sans cette bibliothèque, la percée d'AlexNet en 2012 n'aurait pas été possible."
            }
          ]
        },
        {
          "title": "Nuances",
          "blocks": [
            {
              "p": "Une base d'images trouvées sur Internet et étiquetées à grande échelle peut aussi reproduire des préjugés. En 2019, l'équipe d'ImageNet a réexaminé **une partie précise de la base : les catégories qui décrivent des personnes**. Le problème venait surtout de leurs **étiquettes**, c'est-à-dire des mots utilisés pour nommer ces personnes. Sur 2 832 catégories de personnes, 1 593 ont été jugées offensantes ou sensibles, et l'équipe a prévu d'en retirer les images, environ 600 000. **Le reste de la base n'était pas concerné par cet examen.**"
            }
          ]
        }
      ],
      "sources": [
        {
          "label": "Deng et al., CVPR 2009",
          "href": "https://wordnet.cs.princeton.edu/papers/imagenet_cvpr09.pdf"
        },
        {
          "label": "Princeton Engineering, histoire d'ImageNet",
          "href": "https://engineering.princeton.edu/?p=19595"
        },
        {
          "label": "Russakovsky et al., le défi ImageNet, IJCV 2015",
          "href": "https://arxiv.org/pdf/1409.0575"
        },
        {
          "label": "ImageNet, mise à jour de septembre 2019",
          "href": "https://image-net.org/update-sep-17-2019"
        },
        {
          "label": "Yang et al., FAT* 2020",
          "href": "https://arxiv.org/abs/1912.07726v1"
        }
      ]
    },
    {
      "id": "expo-1-2",
      "number": "1.2",
      "title": "AlexNet, le jour où les machines ont appris à voir",
      "meta": "Innovation · 2012 · Université de Toronto (Canada)",
      "sections": [
        {
          "title": "Introduction",
          "blocks": [
            {
              "p": "En 2012, une petite équipe universitaire remporte le défi ImageNet avec un écart que personne n'attendait. Elle relance d'un coup une idée que beaucoup croyaient dépassée : les réseaux de neurones artificiels."
            }
          ]
        },
        {
          "title": "L'histoire",
          "blocks": [
            {
              "p": "Les réseaux de neurones « convolutifs », qui imitent grossièrement la façon dont l'œil analyse une image, existaient depuis les années 1980–1990. Mais ils restaient trop lents et trop gourmands en exemples."
            },
            {
              "p": "Alex Krizhevsky, Ilya Sutskever et leur directeur Geoffrey Hinton réunissent alors trois ingrédients :"
            },
            {
              "list": [
                "les millions d'images d'ImageNet ;",
                "un réseau beaucoup plus grand que d'habitude, avec 60 millions de réglages internes (les « paramètres ») ;",
                "deux cartes graphiques de jeu vidéo pour accélérer les calculs."
              ]
            },
            {
              "p": "Chaque carte n'ayant que 3 Go de mémoire, l'équipe coupe son réseau en deux et répartit le travail entre les deux cartes. L'entraînement dure cinq à six jours."
            },
            {
              "p": "Le 30 septembre 2012, l'équipe, nommée « SuperVision », soumet son programme au défi. Résultat : 15,3 % d'erreur, contre 26,2 % pour le deuxième. On retiendra ce réseau sous le nom d'« AlexNet », du prénom de son premier auteur."
            }
          ]
        },
        {
          "title": "Les personnes",
          "blocks": [
            {
              "p": "Alex Krizhevsky, Ilya Sutskever et Geoffrey Hinton, à l'Université de Toronto."
            }
          ]
        },
        {
          "title": "Repères",
          "blocks": [
            {
              "list": [
                "2012 : 15,3 % d'erreur contre 26,2 %. On compte une erreur si la bonne réponse ne figure pas parmi les cinq propositions de la machine.",
                "Le réseau : 60 millions de paramètres et 650 000 neurones artificiels.",
                "2024 : Geoffrey Hinton reçoit le prix Nobel de physique avec John Hopfield, « pour des découvertes et inventions fondatrices qui permettent l'apprentissage automatique avec des réseaux de neurones artificiels »."
              ]
            }
          ]
        },
        {
          "title": "Pourquoi c'est important",
          "blocks": [
            {
              "p": "AlexNet a été **un tournant majeur**. En montrant de façon spectaculaire ce que pouvaient faire de grands réseaux de neurones entraînés sur des cartes graphiques, ce résultat a **contribué à accélérer l'adoption de l'apprentissage profond**, d'abord en vision par ordinateur, puis dans d'autres domaines de l'IA."
            }
          ]
        },
        {
          "title": "Nuances",
          "blocks": [
            {
              "list": [
                "**Une innovation, pas une invention partie de rien.** AlexNet n'a pas inventé les réseaux de neurones. Son exploit est d'avoir réuni des idées existantes, des données massives et le calcul sur cartes graphiques.",
                "**Une anecdote retirée.** Un récit souvent répété dit que le réseau aurait été entraîné « dans une chambre ». Nous ne l'avons trouvé dans aucune source fiable, donc nous ne l'affirmons pas."
              ]
            }
          ]
        }
      ],
      "sources": [
        {
          "label": "Krizhevsky, Sutskever, Hinton, article de 2012 (version CACM)",
          "href": "https://cacm.acm.org/research/imagenet-classification-with-deep-convolutional-neural-networks"
        },
        {
          "label": "Article original (PDF)",
          "href": "https://courses.cs.duke.edu/fall16/compsci527/papers/Krizhevsky%20et%20al%20DNN%20ImageNet%202012.pdf"
        },
        {
          "label": "Prix Nobel 2024",
          "href": "https://nobelprize.org/all-nobel-prizes-2024/"
        }
      ]
    },
    {
      "id": "expo-1-3",
      "number": "1.3",
      "title": "Le Transformer, l'architecture qui a appris aux machines à lire",
      "meta": "Invention · juin 2017 · Google et Université de Toronto",
      "sections": [
        {
          "title": "Introduction",
          "blocks": [
            {
              "p": "Quand vous parlez à un assistant conversationnel, il y a de bonnes chances qu'un « Transformer » travaille en coulisses. Cette architecture est née d'un article de quelques pages au titre devenu célèbre : *Attention Is All You Need* (« L'attention est tout ce dont vous avez besoin »)."
            }
          ]
        },
        {
          "title": "L'histoire",
          "blocks": [
            {
              "p": "Pour traduire une phrase, les programmes de l'époque la lisaient mot après mot, dans l'ordre. C'était lent, et le début de la phrase s'oubliait vite."
            },
            {
              "p": "Imaginez que chaque mot d'une phrase puisse « regarder » tous les autres et décider lesquels comptent le plus pour lui. *C'est une image pour aider à comprendre, pas une description littérale : la machine ne lit pas et ne comprend pas comme nous.* En réalité, elle calcule pour chaque mot des **poids d'attention**, des nombres qui mesurent à quel point les autres mots doivent influencer sa représentation."
            },
            {
              "p": "En traduction, le modèle obtient de meilleurs scores que les meilleurs systèmes connus, avec un entraînement de 3,5 jours sur huit cartes graphiques pour l'anglais-français."
            }
          ]
        },
        {
          "title": "Les personnes",
          "blocks": [
            {
              "p": "Huit auteurs : Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Łukasz Kaiser et Illia Polosukhin. La plupart travaillent alors chez Google (Google Brain et Google Research). Aidan Gomez, lui, est étudiant à l'Université de Toronto. L'article indique que tous ont contribué à parts égales et que l'ordre des noms a été tiré au hasard."
            }
          ]
        },
        {
          "title": "Repères",
          "blocks": [
            {
              "list": [
                "12 juin 2017 : l'article est mis en ligne (arXiv).",
                "Décembre 2017 : présentation au congrès NIPS, à Long Beach (Californie).",
                "Traduction anglais-français : **41,0 points BLEU** dans la version publiée aux actes du congrès NIPS 2017, et **41,8** dans la version révisée de l'article sur arXiv. Anglais-allemand : 28,4 points.",
                "2018 : deux modèles célèbres reposent sur le Transformer, BERT (Google) et GPT (OpenAI, dont le « T » signifie *Transformer*)."
              ]
            }
          ]
        },
        {
          "title": "Pourquoi c'est important",
          "blocks": [
            {
              "p": "Le Transformer se prête très bien aux calculs en parallèle sur de grandes quantités de texte. C'est la base de la plupart des grands modèles de langage, qui traduisent, résument et dialoguent."
            }
          ]
        },
        {
          "title": "Nuances",
          "blocks": [
            {
              "list": [
                "**Comprendre ne veut pas dire penser.** Ces modèles calculent des liens statistiques entre les mots. Ils peuvent produire des phrases fausses avec beaucoup d'assurance : il faut toujours vérifier ce qu'ils affirment.",
                "**Une invention collective.** Elle s'appuie sur des travaux antérieurs sur l'attention en traduction automatique."
              ]
            }
          ]
        }
      ],
      "sources": [
        {
          "label": "Vaswani et al., arXiv:1706.03762",
          "href": "https://arxiv.org/abs/1706.03762"
        },
        {
          "label": "Fiche Google Research",
          "href": "https://research.google/pubs/attention-is-all-you-need/"
        },
        {
          "label": "Devlin et al., BERT (2018)",
          "href": "https://arxiv.org/pdf/1810.04805v1"
        },
        {
          "label": "Annonce de BERT par Google (2018)",
          "href": "https://research.google/blog/open-sourcing-bert-state-of-the-art-pre-training-for-natural-language-processing/"
        }
      ]
    },
    {
      "id": "expo-1-4",
      "number": "1.4",
      "title": "Gender Shades, le masque blanc qui a révélé les biais de l'IA",
      "meta": "Découverte · 2015–2018 · MIT Media Lab (États-Unis)",
      "sections": [
        {
          "title": "Introduction",
          "blocks": [
            {
              "p": "Et si une machine « voyait » moins bien certaines personnes que d'autres ? Une jeune chercheuse l'a découvert sur son propre visage. Elle l'a ensuite démontré avec méthode."
            }
          ]
        },
        {
          "title": "Le récit personnel de Joy Buolamwini",
          "blocks": [
            {
              "p": "Vers 2015, étudiante au MIT, Joy Buolamwini construit l'*Aspire Mirror*, un miroir qui suit le visage de la personne qui s'y regarde. Mais le logiciel de suivi de visage ne détecte pas le sien. Selon son propre récit, il ne la repère que lorsqu'elle tient un masque blanc devant son visage. Elle appelle ce problème le « regard codé » (*coded gaze*) : les préjugés que les machines héritent des personnes qui les conçoivent et des données qu'on leur donne."
            },
            {
              "p": "*Cet épisode est son témoignage personnel. L'étude qui suit, elle, est une mesure scientifique.*"
            }
          ]
        },
        {
          "title": "L'étude",
          "blocks": [
            {
              "p": "Pour vérifier si le problème est général, Joy Buolamwini et la chercheuse Timnit Gebru constatent d'abord que les bases de visages utilisées pour tester ces logiciels comptent surtout des personnes à peau claire (79,6 % et 86,2 % dans deux bases de référence). Elles construisent donc leur propre jeu de test, plus équilibré : les photos de 1 270 parlementaires de six pays. Ce sont les trois pays d'Afrique et les trois pays d'Europe qui comptent le plus de femmes au parlement."
            },
            {
              "p": "Elles testent ensuite trois logiciels commerciaux qui devinent le genre d'une personne d'après sa photo : ceux d'IBM, de Microsoft et de Face++ (Megvii)."
            },
            {
              "p": "**Étude originale (2018) :** sur les trois systèmes testés, le taux d'erreur le plus élevé pour les femmes à peau foncée atteint **34,7 %**, contre 0,8 % au maximum pour les hommes à peau claire. L'étude classe aussi les peaux selon l'**échelle de Fitzpatrick**, une échelle de six types utilisée en dermatologie. Pour le sous-groupe le plus foncé, le type VI, l'erreur monte à **46,5 % et 46,8 % dans deux des systèmes**."
            }
          ]
        },
        {
          "title": "Les personnes",
          "blocks": [
            {
              "list": [
                "Joy Buolamwini (MIT Media Lab).",
                "Timnit Gebru.",
                "Pour l'étude de suivi de 2019 : Inioluwa Deborah Raji."
              ]
            }
          ]
        },
        {
          "title": "Repères",
          "blocks": [
            {
              "table": {
                "head": [
                  "Date",
                  "Événement"
                ],
                "rows": [
                  [
                    "2015",
                    "L'*Aspire Mirror* et l'épisode du masque"
                  ],
                  [
                    "2016",
                    "Joy Buolamwini fonde l'Algorithmic Justice League, une association pour une IA plus juste"
                  ],
                  [
                    "Février 2018",
                    "Publication de *Gender Shades*"
                  ],
                  [
                    "2019",
                    "Étude de suivi : en sept mois, les trois entreprises ont publié de nouvelles versions et fortement réduit l'écart, surtout pour les femmes à peau foncée. Deux systèmes non visés au départ (Amazon et Kairos) se trompaient encore sur ce groupe dans 31,4 % et 22,5 % des cas."
                  ],
                  [
                    "Juin 2020",
                    "IBM annonce l'arrêt de ses logiciels généralistes de reconnaissance faciale, et Amazon suspend pour un an leur usage par la police"
                  ],
                  [
                    "2023",
                    "Parution de son livre *Unmasking AI*"
                  ]
                ]
              }
            }
          ]
        },
        {
          "title": "Pourquoi c'est important",
          "blocks": [
            {
              "p": "*Gender Shades* a montré qu'une IA peut sembler fiable « en moyenne » tout en échouant pour une partie de la population. Elle a popularisé une idée devenue essentielle : il faut tester les systèmes pour chaque groupe de personnes, et publier les résultats."
            }
          ]
        },
        {
          "title": "Nuances",
          "blocks": [
            {
              "list": [
                "**Corriger les chiffres ne suffit pas.** Les autrices de l'étude de 2019 rappellent qu'une reconnaissance faciale plus précise peut quand même menacer la vie privée et les libertés.",
                "**Une étude elle-même limitée.** Elle classe le genre en deux catégories seulement, comme les logiciels testés, et ne mesure qu'une seule tâche : deviner le genre.",
                "**Les décisions d'IBM et d'Amazon en 2020** ont été prises dans un contexte plus large de débat public. Des associations comme Access Now attribuent à ces recherches un rôle important, mais elles n'en sont pas la seule cause."
              ]
            }
          ]
        }
      ],
      "sources": [
        {
          "label": "Buolamwini & Gebru, PMLR 81 (2018)",
          "href": "https://proceedings.mlr.press/v81/buolamwini18a.html"
        },
        {
          "label": "MIT News, février 2018",
          "href": "https://news.mit.edu/2018/study-finds-gender-skin-type-bias-artificial-intelligence-systems-0212"
        },
        {
          "label": "Projet Gender Shades, MIT Media Lab",
          "href": "https://www.media.mit.edu/projects/gender-shades/overview"
        },
        {
          "label": "Raji & Buolamwini, *Actionable Auditing* (2019)",
          "href": "https://www.media.mit.edu/publications/actionable-auditing-investigating-the-impact-of-publicly-naming-biased-performance-results-of-commercial-ai-products/"
        },
        {
          "label": "Le masque blanc, récit relayé par MIT News",
          "href": "https://news.mit.edu/news-clip/mashable-68"
        },
        {
          "label": "Google Arts & Culture (Barbican)",
          "href": "https://artsandculture.google.com/story/BQWBaNKAVWQPJg"
        },
        {
          "label": "NPR, IBM (juin 2020)",
          "href": "https://www.npr.org/2020/06/09/873298837/ibm-abandons-facial-recognition-products-condemns-racially-biased-surveillance"
        },
        {
          "label": "TechCrunch, Amazon (juin 2020)",
          "href": "https://techcrunch.com/2020/06/10/amazon-rekognition-moratorium"
        },
        {
          "label": "Access Now",
          "href": "https://www.accessnow.org/amazon-halts-police-use-of-rekognition/"
        },
        {
          "label": "*Unmasking AI*, MIT Media Lab",
          "href": "https://www.media.mit.edu/publications/unmasking-ai"
        }
      ]
    }
  ]
} satisfies HallDocument;

export default fr;
