/* ============================================
   ChessMind — Famous Grandmaster Games Database
   ============================================ */

const GRANDMASTERS = [
    {
        id: 'anand',
        name: 'Viswanathan Anand',
        country: '🇮🇳 India',
        avatar: '♔',
        style: 'Lightning Calculator',
        quote: '"Chess is like life. You must have a plan, but you must also be ready to change it."',
        era: '1988-present',
        achievements: '5× World Chess Champion',
        bio: 'Known as the "Lightning Kid" for his incredibly fast play, Anand dominated chess for over two decades with his unmatched calculating ability and versatile style.'
    },
    {
        id: 'kasparov',
        name: 'Garry Kasparov',
        country: '🇷🇺 Russia',
        avatar: '♚',
        style: 'Dynamic Attacker',
        quote: '"Chess is mental torture."',
        era: '1973-2005',
        achievements: 'Youngest World Champion at 22',
        bio: 'Kasparov\'s aggressive, dynamic playing style and deep preparation revolutionized chess. He held the world #1 ranking for 255 months.'
    },
    {
        id: 'fischer',
        name: 'Bobby Fischer',
        country: '🇺🇸 USA',
        avatar: '♛',
        style: 'Perfectionist',
        quote: '"Chess demands total concentration and a love for the game."',
        era: '1956-1992',
        achievements: '11th World Chess Champion',
        bio: 'Fischer\'s contributions to chess theory and his legendary 1972 World Championship match against Spassky brought chess to mainstream worldwide attention.'
    },
    {
        id: 'carlsen',
        name: 'Magnus Carlsen',
        country: '🇳🇴 Norway',
        avatar: '♕',
        style: 'Universal Player',
        quote: '"I am not the greatest. I just play the moves that are best in the position."',
        era: '2004-present',
        achievements: '5× World Chess Champion, highest rated ever (2882)',
        bio: 'Carlsen\'s versatile and pragmatic style combined with his extraordinary endgame technique makes him arguably the greatest player in chess history.'
    },
    {
        id: 'tal',
        name: 'Mikhail Tal',
        country: '🇱🇻 Latvia',
        avatar: '♞',
        style: 'Magician of Chess',
        quote: '"You must take your opponent into a deep dark forest where 2+2=5."',
        era: '1949-1992',
        achievements: '8th World Chess Champion',
        bio: 'Tal\'s audacious sacrifices and brilliant tactical combinations made him one of the most exciting players ever. His games are a treasure trove for learning tactics.'
    },
    {
        id: 'capablanca',
        name: 'José Raúl Capablanca',
        country: '🇨🇺 Cuba',
        avatar: '♝',
        style: 'Natural Genius',
        quote: '"You may learn much more from a game you lose than from a game you win."',
        era: '1901-1942',
        achievements: '3rd World Chess Champion',
        bio: 'Known as the "Chess Machine" for his seemingly effortless play, Capablanca\'s endgame mastery and clear positional understanding set standards that endure today.'
    }
];

const FAMOUS_GAMES = {
    anand: [
        {
            id: 'anand_topalov_2010',
            title: 'The Lightning Strike',
            white: 'Viswanathan Anand',
            black: 'Veselin Topalov',
            year: 2010,
            event: 'World Championship, Sofia',
            result: '1-0',
            opening: 'Catalan Opening',
            moves: [
                { san: 'd4', comment: 'Anand opens with the queen\'s pawn, his reliable weapon in world championship matches.' },
                { san: 'Nf6', comment: 'Topalov responds flexibly.' },
                { san: 'c4', comment: 'The Catalan setup — Anand was incredibly well-prepared in this opening.' },
                { san: 'e6', comment: '' },
                { san: 'Nf3', comment: '' },
                { san: 'd5', comment: '' },
                { san: 'g3', comment: 'The fianchetto — a hallmark of the Catalan. The bishop will exert long-term pressure on the queenside.' },
                { san: 'Bb4+', comment: 'Topalov pins the knight, trying to disrupt Anand\'s smooth development.' },
                { san: 'Bd2', comment: 'Simple and effective. Anand doesn\'t mind trading this bishop.' },
                { san: 'Be7', comment: 'Topalov retreats, having provoked the bishop to d2.' },
                { san: 'Bg2', comment: '💡 The Catalan bishop! This piece is the heart of White\'s strategy, controlling the long diagonal.' },
                { san: 'O-O', comment: 'Both sides castle for king safety.' },
                { san: 'O-O', comment: '' },
                { san: 'c6', comment: '' },
                { san: 'Qc2', comment: 'Anand positions his queen on a key square, preparing the pawn break.' },
                { san: 'b6', comment: '' },
                { san: 'Rd1', comment: '🧠 Anand\'s thinking: "I need to build pressure slowly. Place every piece on its optimal square before striking."' },
                { san: 'Bb7', comment: '' },
                { san: 'a4', comment: 'Gaining space on the queenside — a typical Anand strategy.' },
                { san: 'Nbd7', comment: '' }
            ],
            thinking: [
                'Anand chose the Catalan because he knew Topalov was less comfortable in slow, strategic positions.',
                'The key idea is the fianchettoed bishop on g2, which controls the long diagonal and puts pressure on Black\'s queenside.',
                'Anand builds up slowly — this is "prophylactic thinking": improving your position while limiting your opponent\'s options.',
                'In the Catalan, White often sacrifices a pawn for long-term positional compensation. Anand was a master at evaluating these positions.'
            ]
        },
        {
            id: 'anand_kramnik_2008',
            title: 'The World Champion\'s Brilliance',
            white: 'Viswanathan Anand',
            black: 'Vladimir Kramnik',
            year: 2008,
            event: 'World Championship, Bonn',
            result: '1-0',
            opening: 'Nimzo-Indian Defense',
            moves: [
                { san: 'd4', comment: 'Anand opens 1.d4 — he varied his openings throughout the match to keep Kramnik off-balance.' },
                { san: 'Nf6', comment: '' },
                { san: 'c4', comment: '' },
                { san: 'e6', comment: '' },
                { san: 'Nc3', comment: '' },
                { san: 'Bb4', comment: 'The Nimzo-Indian — one of the most respected defenses in chess.' },
                { san: 'Qc2', comment: '🧠 The Classical Variation. Anand prepares to recapture on c3 with the queen, avoiding doubled pawns.' },
                { san: 'O-O', comment: '' },
                { san: 'a3', comment: 'Forcing a decision from the bishop.' },
                { san: 'Bxc3+', comment: '' },
                { san: 'Qxc3', comment: '💡 Key insight: The queen on c3 is very active, controlling both the center and the queenside.' },
                { san: 'd5', comment: 'Kramnik strikes in the center immediately.' },
                { san: 'Nf3', comment: '' },
                { san: 'dxc4', comment: '' },
                { san: 'Qxc4', comment: '' },
                { san: 'b6', comment: '' },
                { san: 'Bg5', comment: 'Anand pins the knight to the queen — increasing the pressure.' },
                { san: 'Ba6', comment: '' },
                { san: 'Qa4', comment: '🧠 Anand\'s method: constantly probe weaknesses while maintaining harmony among his pieces.' },
                { san: 'Bb7', comment: '' }
            ],
            thinking: [
                'Against Kramnik, Anand chose openings that gave him long-term pressure rather than sharp tactical battles.',
                'Kramnik was known as the greatest defender in chess, so Anand needed to outplay him positionally.',
                'The Nimzo-Indian was chosen because it leads to complex middlegames where Anand\'s calculating ability gives him an edge.',
                'Anand\'s strategy: maintain small advantages and convert them through superior technique.'
            ]
        }
    ],
    kasparov: [
        {
            id: 'kasparov_topalov_1999',
            title: 'Kasparov\'s Immortal',
            white: 'Garry Kasparov',
            black: 'Veselin Topalov',
            year: 1999,
            event: 'Wijk aan Zee',
            result: '1-0',
            opening: 'Pirc Defense',
            moves: [
                { san: 'e4', comment: 'Kasparov\'s favorite first move — aggressive and principled.' },
                { san: 'd6', comment: 'Topalov plays the Pirc, a flexible but slightly passive defense.' },
                { san: 'd4', comment: 'Occupying the center with two pawns.' },
                { san: 'Nf6', comment: '' },
                { san: 'Nc3', comment: '' },
                { san: 'g6', comment: '' },
                { san: 'Be3', comment: '' },
                { san: 'Bg7', comment: '' },
                { san: 'Qd2', comment: '🧠 Kasparov plans to castle queenside and launch a kingside attack — his signature strategy!' },
                { san: 'c6', comment: '' },
                { san: 'f3', comment: 'Reinforcing the center. Kasparov is building a fortress before attacking.' },
                { san: 'b5', comment: 'Topalov tries counterplay, but Kasparov is already thinking 10 moves ahead.' },
                { san: 'Nge2', comment: '' },
                { san: 'Nbd7', comment: '' },
                { san: 'Bh6', comment: '💡 Brilliant! Trading the dark-squared bishops weakens Black\'s king position.' },
                { san: 'Bxh6', comment: '' },
                { san: 'Qxh6', comment: '' },
                { san: 'Bb7', comment: '' },
                { san: 'a3', comment: 'Prophylaxis — preventing any b4 push while preparing the attack.' },
                { san: 'e5', comment: 'Topalov tries to open the position, but Kasparov turns this into an advantage.' }
            ],
            thinking: [
                'This game is often called "Kasparov\'s Immortal" because of the stunning queen sacrifice that followed.',
                'Kasparov\'s plan was simple but powerful: trade dark-squared bishops, then attack the weakened dark squares around Black\'s king.',
                'His ability to combine strategic planning with brilliant tactical execution was unmatched.',
                'The key lesson: always think about your opponent\'s weaknesses, especially around the king.'
            ]
        }
    ],
    fischer: [
        {
            id: 'fischer_spassky_1972_g6',
            title: 'The Game of the Century',
            white: 'Bobby Fischer',
            black: 'Boris Spassky',
            year: 1972,
            event: 'World Championship, Reykjavik (Game 6)',
            result: '1-0',
            opening: 'Queen\'s Gambit Declined',
            moves: [
                { san: 'c4', comment: '🧠 A surprise! Fischer almost always played 1.e4, but here he plays the English to confuse Spassky.' },
                { san: 'e6', comment: '' },
                { san: 'Nf3', comment: '' },
                { san: 'd5', comment: '' },
                { san: 'd4', comment: 'Transposing into a Queen\'s Gambit — Fischer shows his versatility.' },
                { san: 'Nf6', comment: '' },
                { san: 'Nc3', comment: '' },
                { san: 'Be7', comment: '' },
                { san: 'Bg5', comment: '' },
                { san: 'O-O', comment: '' },
                { san: 'e3', comment: '' },
                { san: 'h6', comment: 'Spassky asks the bishop to declare its intentions.' },
                { san: 'Bh4', comment: '💡 Fischer maintains the pin. This bishop is important for controlling the game.' },
                { san: 'b6', comment: '' },
                { san: 'cxd5', comment: '' },
                { san: 'Nxd5', comment: '' },
                { san: 'Bxe7', comment: '' },
                { san: 'Qxe7', comment: '' },
                { san: 'Nxd5', comment: '' },
                { san: 'exd5', comment: '' }
            ],
            thinking: [
                'Fischer\'s decision to play 1.c4 was psychological warfare — Spassky expected 1.e4 and Fischer disrupted his preparation.',
                'This game was praised as one of the greatest ever played, earning a standing ovation from the audience.',
                'Fischer showed that a great player doesn\'t just know one opening — versatility is a weapon.',
                'The beauty of this game lies in Fischer\'s smooth piece coordination and long-term planning.'
            ]
        }
    ],
    carlsen: [
        {
            id: 'carlsen_anand_2013',
            title: "The Champion's Endgame",
            white: 'Magnus Carlsen',
            black: 'Viswanathan Anand',
            year: 2013,
            event: 'World Championship, Chennai (Game 5)',
            result: '1-0',
            opening: 'Ruy Lopez',
            moves: [
                { san: 'e4', comment: 'Carlsen opens with the king\'s pawn.' },
                { san: 'e5', comment: '' },
                { san: 'Nf3', comment: '' },
                { san: 'Nc6', comment: '' },
                { san: 'Bb5', comment: 'The Ruy Lopez — one of the oldest and most respected openings in chess.' },
                { san: 'Nf6', comment: 'The Berlin Defense — made famous by Kramnik against Kasparov.' },
                { san: 'O-O', comment: '' },
                { san: 'Nxe4', comment: '' },
                { san: 'd4', comment: '' },
                { san: 'Nd6', comment: '' },
                { san: 'Bxc6', comment: '' },
                { san: 'dxc6', comment: '' },
                { san: 'dxe5', comment: '' },
                { san: 'Nf5', comment: '' },
                { san: 'Qxd8+', comment: '💡 The Berlin endgame — queens come off early, but the game is far from drawn! Carlsen is an endgame magician.' },
                { san: 'Kxd8', comment: '' },
                { san: 'Nc3', comment: '' },
                { san: 'Bd7', comment: '' },
                { san: 'b3', comment: '🧠 Carlsen plays slowly and methodically — his strength is grinding down opponents in seemingly equal positions.' },
                { san: 'Ke8', comment: '' }
            ],
            thinking: [
                'Carlsen chose the Berlin to reach a position where his superior endgame technique would be decisive.',
                'His strategy against Anand was to avoid sharp tactics (where Anand excels) and instead play long, grinding games.',
                'In seemingly equal positions, Carlsen creates small imbalances and then exploits them with incredible precision.',
                'This game shows why endgame study is so important — even grandmasters can be outplayed in the endgame!'
            ]
        }
    ],
    tal: [
        {
            id: 'tal_botvinnik_1960',
            title: "The Magician's Attack",
            white: 'Mikhail Tal',
            black: 'Mikhail Botvinnik',
            year: 1960,
            event: 'World Championship (Game 6)',
            result: '1-0',
            opening: 'French Defense',
            moves: [
                { san: 'e4', comment: '' },
                { san: 'e6', comment: 'Botvinnik chooses the solid French Defense.' },
                { san: 'd4', comment: '' },
                { san: 'd5', comment: '' },
                { san: 'Nc3', comment: '' },
                { san: 'Bb4', comment: 'The Winawer Variation — sharp and double-edged.' },
                { san: 'e5', comment: '🧠 Tal chooses the most aggressive variation, pushing the pawn forward to gain space.' },
                { san: 'c5', comment: '' },
                { san: 'a3', comment: '' },
                { san: 'Bxc3+', comment: '' },
                { san: 'bxc3', comment: '💡 Tal accepts doubled pawns — but gains the bishop pair and open lines for attack!' },
                { san: 'Ne7', comment: '' },
                { san: 'Qg4', comment: 'Typical Tal! The queen jumps into attack immediately.' },
                { san: 'Qc7', comment: '' },
                { san: 'Qxg7', comment: '🔥 Tal grabs the g-pawn — incredibly brave against a World Champion!' },
                { san: 'Rg8', comment: '' },
                { san: 'Qxh7', comment: 'Tal continues his material grab, trusting his ability to handle the complications.' },
                { san: 'cxd4', comment: '' },
                { san: 'Ne2', comment: '' },
                { san: 'Nbc6', comment: '' }
            ],
            thinking: [
                'Tal\'s philosophy: "When I see a good sacrifice, I calculate. When I don\'t see one, I sacrifice anyway!"',
                'Against the systematic Botvinnik, Tal played with wild abandon, creating chaos on the board.',
                'The lesson: sometimes, bold play and confidence are more important than perfect calculation.',
                'Tal won the World Championship by overwhelming Botvinnik with the sheer creativity and complexity of his play.'
            ]
        }
    ],
    capablanca: [
        {
            id: 'capablanca_marshall_1918',
            title: "The Machine Defends",
            white: 'José Raúl Capablanca',
            black: 'Frank Marshall',
            year: 1918,
            event: 'New York',
            result: '1-0',
            opening: 'Ruy Lopez, Marshall Attack',
            moves: [
                { san: 'e4', comment: '' },
                { san: 'e5', comment: '' },
                { san: 'Nf3', comment: '' },
                { san: 'Nc6', comment: '' },
                { san: 'Bb5', comment: 'The Ruy Lopez again — the opening of champions.' },
                { san: 'a6', comment: '' },
                { san: 'Ba4', comment: '' },
                { san: 'Nf6', comment: '' },
                { san: 'O-O', comment: '' },
                { san: 'Be7', comment: '' },
                { san: 'Re1', comment: '' },
                { san: 'b5', comment: '' },
                { san: 'Bb3', comment: '' },
                { san: 'd5', comment: '💡 The Marshall Attack! Marshall had prepared this sacrifice for years, waiting to unleash it against Capablanca.' },
                { san: 'exd5', comment: '' },
                { san: 'Nxd5', comment: '' },
                { san: 'Nxe5', comment: 'Capablanca accepts the challenge.' },
                { san: 'Nxe5', comment: '' },
                { san: 'Rxe5', comment: '' },
                { san: 'c6', comment: '' }
            ],
            thinking: [
                'Marshall spent years analyzing this sacrifice, and saved it for one of the strongest players of the time.',
                'Capablanca\'s defensive genius: he handled the attack coolly, finding the best defensive moves over the board.',
                'The lesson: in chess, preparation matters, but natural talent and calm defense can overcome even the best preparation.',
                'Capablanca was known as "The Chess Machine" because he seemed to play perfectly without effort.'
            ]
        }
    ]
};
