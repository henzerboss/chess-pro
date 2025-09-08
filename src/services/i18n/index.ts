// src/i18n/index.ts
import * as Localization from "expo-localization";
import i18next from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      // Home
      home_title: "Chess Pro",
      home_play_button: "Start Game",
      home_settings_button: "Settings",
      home_game_mode: "Game Mode",
      home_difficulty: "Difficulty",
      home_variant: "Variant",
      difficulty_beginner: "Beginner",
      difficulty_casual: "Casual",
      difficulty_club: "Club",
      difficulty_expert: "Expert",
      difficulty_grandmaster: "Grandmaster",

      // Variants
      variant_chess: "Chess",
      variant_classic: "Classic",
      variant_blitz: "Blitz",
      variant_rapid: "Rapid",
      variant_50move: "50-move Rule",
      loading_engine: "Loading engine…",

      // Modes & Difficulty
      mode_2p: "2 Players",
      mode_ai: "vs AI",
      difficulty_easy: "Easy",
      difficulty_medium: "Medium",
      difficulty_hard: "Hard",

      // Game
      game_turn: "{{player}}'s Turn",
      game_score: "Score",
      game_restart: "Restart",
      game_rules: "Rules",
      game_hint: "Hint",
      player1: "White",
      player2: "Black",
      player1_genitive: "White",
      player2_genitive: "Black",
      game_over_player_wins: "{{player}} Won!",
      game_over_draw: "It's a Draw!",
      play_again: "Play Again",
      main_menu: "Main Menu",

      // Variant-specific notes
      rules_classic_intro:
        "Classic chess with standard rules and typical long time control (e.g., 60 minutes per side). All standard draw conditions apply: stalemate, threefold repetition, insufficient material, and the 50-move rule.",
      rules_blitz_intro:
        "Blitz chess with very short time control (e.g., 5 minutes per side). Standard rules apply. If your time runs out, you lose (unless the opponent has insufficient mating material).",
      rules_rapid_intro:
        "Rapid chess with moderate time control (e.g., 10–15 minutes per side). Same rules as classical chess, but faster pace requires tight time management.",
      rules_50move_intro:
        "Standard chess rules apply. Additionally, if no pawn move or capture has occurred in the last 50 moves by each side (100 half-moves), the game is drawn automatically (50-move rule).",

      // (kept from your draft)
      rules_blitz_win:
        "Blitz is played with very short time controls (e.g., 3 minutes). Standard chess rules apply, but if your time runs out, you lose.",
      rules_rapid_win:
        "Rapid is played with moderate time controls (10–15 minutes). Rules are the same as classical chess, but faster pace requires time management.",

      // Rules screen (Chess)
      rules_title: "{{variant}} Rules",
      rules_section_board: "Board and Setup",
      rules_section_movement: "Movement",
      rules_section_capture: "Captures & Special",
      rules_section_king: "King & Castling",
      rules_section_win: "Winning / Draws",

      hint_move_from_to: "Move {{from}} → {{to}}",
      hint_castle_short: "Short castling — quickly tucks the king to safety",
      hint_castle_long:
        "Long castling — reinforces the center and connects the rooks",
      hint_promotion:
        "Pawn promotion threat — aim to convert for material edge",
      hint_capture_queen: "Capture the opponent’s queen — huge material gain",
      hint_capture_rook: "Capture the opponent’s rook — solid material gain",
      hint_capture_piece: "Favorable capture",
      hint_capture_with_check: "Capture with check — double benefit",
      hint_give_check: "Give check — forces a response",
      hint_improve:
        "Improve the position: activate pieces and control key squares",
      hint_calculating: "Calculating...",
      hint_no_move: "No hint available",

      // Settings
      settings_title: "Settings",
      settings_language: "Language",
      settings_theme: "Theme",
      settings_theme_light: "Light",
      settings_theme_dark: "Dark",
      settings_theme_system: "System",
      settings_feedback: "Send Feedback",
      settings_rate_app: "Rate App",

      // Stats
      stats_title: "Statistics",
      stats_total_games: "Total Games",
      stats_wins: "Wins",
      stats_losses: "Losses",
      stats_draws: "Draws",

      // Update
      update_title: "Update Available",
      update_message:
        "A new version is available. We recommend updating for new features and improvements.",
      update_now: "Update Now",
      update_later: "Later",
    },
  },
  ru: {
    translation: {
      // Home
      home_title: "Шахматы Pro",
      home_play_button: "Начать игру",
      home_settings_button: "Настройки",
      home_game_mode: "Режим игры",
      home_difficulty: "Сложность",
      home_variant: "Вариант игры",
      difficulty_beginner: "Новичок",
      difficulty_casual: "Любитель",
      difficulty_club: "Клубный",
      difficulty_expert: "Эксперт",
      difficulty_grandmaster: "Гроссмейстер",

      // Variants
      variant_chess: "Шахматы",
      variant_classic: "Классика",
      variant_blitz: "Блиц",
      variant_rapid: "Рапид",
      variant_50move: "Правило 50 ходов",
      loading_engine: "Загрузка движка…",

      // Modes & Difficulty
      mode_2p: "2 игрока",
      mode_ai: "против ИИ",
      difficulty_easy: "Простой",
      difficulty_medium: "Средний",
      difficulty_hard: "Сложный",

      // Game
      game_turn: "Ход {{player}}",
      game_score: "Счёт",
      game_restart: "Заново",
      game_rules: "Правила",
      game_hint: "Подсказка",
      player1: "Белые",
      player2: "Чёрные",
      player1_genitive: "белых",
      player2_genitive: "чёрных",
      game_over_player_wins: "Победили {{player}}!",
      game_over_draw: "Ничья!",
      play_again: "Сыграть ещё",
      main_menu: "Главное меню",

      // Variant-specific notes
      rules_classic_intro:
        "Классические шахматы со стандартными правилами и длинным контролем времени (например, 60 минут на сторону). Все стандартные основания для ничьей действуют: пат, троекратное повторение, недостаток материала и правило 50 ходов.",
      rules_blitz_intro:
        "Блиц с очень коротким контролем (например, 5 минут на сторону). Правила те же. Проигрывает тот, у кого истекло время (если у соперника есть достаточный матовый материал).",
      rules_rapid_intro:
        "Рапид с умеренным контролем (например, 10–15 минут на сторону). Правила классики сохраняются, но темп выше — важно управлять временем.",
      rules_50move_intro:
        "Игра по стандартным правилам. Дополнительно: если в течение 50 ходов каждой стороны (100 полуходов) не было ни одного хода пешкой и ни одного взятия, партия автоматически заканчивается ничьёй (правило 50 ходов).",

      // (из вашего черновика — можно удалить, если не нужно)
      rules_blitz_win:
        "Блиц играется с очень коротким контролем времени (например, 3 минуты). Правила шахмат те же, но проигрывает тот, у кого закончилось время.",
      rules_rapid_win:
        "Рапид играется с ограничением времени 10–15 минут. Правила классики сохраняются, но игра идёт быстрее, и важно управлять временем.",

      // Rules screen (Chess)
      rules_title: "Правила: {{variant}}",
      rules_section_board: "Доска и расстановка",
      rules_section_movement: "Ходы",
      rules_section_capture: "Взятия и особые правила",
      rules_section_king: "Король и рокировка",
      rules_section_win: "Победа / ничья",

      rules_chess_board:
        "Игра на доске 8×8. Белые ходят первыми. У каждого по 16 фигур: 8 пешек, 2 коня, 2 слона, 2 ладьи, ферзь и король. Расстановка стандартная.",
      rules_chess_movement:
        "Ходы: пешка вперёд (на одну, со старта — на две), конь буквой «Г», слон по диагонали, ладья по вертикали/горизонтали, ферзь в любом направлении, король — на одну клетку в любом направлении.",
      rules_chess_capture:
        "Бить можно, встав на клетку фигуры соперника. Особые правила: взятие на проходе (пешка бьёт пешку, прошедшую две клетки), превращение пешки (достигнув последней горизонтали, обычно в ферзя).",
      rules_chess_king:
        "Шах — король под боем; его нужно немедленно устранить. Рокировка: король смещается на две клетки к ладье, ладья перескакивает через короля. Условия: оба не ходили, между ними нет фигур, король не под шахом и не проходит/не встаёт под шах.",
      rules_chess_win:
        "Победа — мат. Ничья: пат, троекратное повторение, правило 50 ходов, недостаток материала (мат невозможен): K vs K, K+B vs K, K+N vs K, K+B vs K+B при слонах одного цвета, или по соглашению.",

      // Settings
      settings_title: "Настройки",
      settings_language: "Язык",
      settings_theme: "Тема",
      settings_theme_light: "Светлая",
      settings_theme_dark: "Тёмная",
      settings_theme_system: "Системная",
      settings_feedback: "Обратная связь",
      settings_rate_app: "Оценить приложение",

      // Stats
      stats_title: "Статистика",
      stats_total_games: "Всего игр",
      stats_wins: "Побед",
      stats_losses: "Поражений",
      stats_draws: "Ничьих",

      // Update
      update_title: "Доступно обновление",
      update_message:
        "Доступна новая версия приложения. Рекомендуем обновиться для новых функций и улучшений.",
      update_now: "Обновить",
      update_later: "Позже",
    },
  },
  es: {
    translation: {
      home_title: "Ajedrez Pro",
      home_play_button: "Empezar",
      home_settings_button: "Ajustes",
      home_game_mode: "Modo de juego",
      home_difficulty: "Dificultad",
      home_variant: "Variante",
      variant_chess: "Ajedrez",
      variant_classic: "Clásico",
      variant_blitz: "Blitz",
      variant_rapid: "Rápidas",
      variant_50move: "Regla de 50 jugadas",
      mode_2p: "2 Jugadores",
      mode_ai: "vs IA",

      difficulty_easy: "Fácil",
      difficulty_medium: "Medio",
      difficulty_hard: "Difícil",
      difficulty_beginner: "Principiante",
      difficulty_casual: "Casual",
      difficulty_club: "Club",
      difficulty_expert: "Experto",
      difficulty_grandmaster: "Gran Maestro",

      // Variant-specific notes
      rules_classic_intro:
        "Ajedrez clásico con reglas estándar y control de tiempo largo (p. ej., 60 minutos por lado). Se aplican todas las tablas estándar: ahogado, triple repetición, material insuficiente y la regla de las 50 jugadas.",
      rules_blitz_intro:
        "Ajedrez blitz con control de tiempo muy corto (p. ej., 5 minutos por lado). Se aplican las reglas estándar. Si tu tiempo se agota, pierdes (salvo que el rival no tenga material suficiente para dar mate).",
      rules_rapid_intro:
        "Ajedrez rápido con control de tiempo moderado (p. ej., 10–15 minutos por lado). Las reglas son las mismas, pero exige una mejor gestión del tiempo.",
      rules_50move_intro:
        "Se aplican las reglas estándar. Además, si durante 50 jugadas por bando (100 medios movimientos) no hay movimiento de peón ni captura, la partida termina automáticamente en tablas (regla de las 50 jugadas).",

      hint_move_from_to: "Jugada {{from}} → {{to}}",
      hint_castle_short:
        "Enroque corto: pone al rey a salvo rápidamente",
      hint_castle_long:
        "Enroque largo: refuerza el centro y conecta las torres",
      hint_promotion:
        "Amenaza de coronación del peón: busca promover para ventaja material",
      hint_capture_queen: "Capturar la dama rival: gran ganancia material",
      hint_capture_rook: "Capturar la torre rival: buena ganancia material",
      hint_capture_piece: "Captura favorable",
      hint_capture_with_check: "Captura con jaque: doble beneficio",
      hint_give_check: "Dar jaque: obliga a responder",
      hint_improve:
        "Mejorar la posición: activar piezas y controlar casillas clave",
      hint_calculating: "Calculando...",
      hint_no_move: "No hay sugerencia disponible",
      loading_engine: "Cargando motor…",

      game_turn: "Turno de {{player}}",
      game_score: "Puntuación",
      game_restart: "Reiniciar",
      game_rules: "Reglas",
      game_hint: "Pista",
      player1: "Blancas",
      player2: "Negras",
      player1_genitive: "las Blancas",
      player2_genitive: "las Negras",
      game_over_player_wins: "¡Ganan {{player}}!",
      game_over_draw: "¡Empate!",
      play_again: "Jugar de nuevo",
      main_menu: "Menú Principal",

      rules_title: "Reglas de {{variant}}",
      rules_section_board: "Tablero y configuración",
      rules_section_movement: "Movimiento",
      rules_section_capture: "Capturas y especiales",
      rules_section_king: "Rey y enroque",
      rules_section_win: "Victoria / Tablas",

      settings_title: "Ajustes",
      settings_language: "Idioma",
      settings_theme: "Tema",
      settings_theme_light: "Claro",
      settings_theme_dark: "Oscuro",
      settings_theme_system: "Sistema",
      settings_feedback: "Enviar comentarios",
      settings_rate_app: "Calificar app",

      stats_title: "Estadísticas",
      stats_total_games: "Partidas",
      stats_wins: "Victorias",
      stats_losses: "Derrotas",
      stats_draws: "Tablas",

      update_title: "Actualización disponible",
      update_message:
        "Hay una nueva versión. Recomendamos actualizar para nuevas funciones y mejoras.",
      update_now: "Actualizar ahora",
      update_later: "Más tarde",
    },
  },
  it: {
    translation: {
      home_title: "Scacchi Pro",
      home_play_button: "Inizia",
      home_settings_button: "Impostazioni",
      home_game_mode: "Modalità di gioco",
      home_difficulty: "Difficoltà",
      home_variant: "Variante",
      variant_chess: "Scacchi",
      variant_classic: "Classico",
      variant_blitz: "Blitz",
      variant_rapid: "Rapid",
      variant_50move: "Regola delle 50 mosse",
      mode_2p: "2 Giocatori",
      mode_ai: "vs IA",
      difficulty_easy: "Facile",
      difficulty_medium: "Medio",
      difficulty_hard: "Difficile",
      difficulty_beginner: "Principiante",
      difficulty_casual: "Casual",
      difficulty_club: "Club",
      difficulty_expert: "Esperto",
      difficulty_grandmaster: "Grande Maestro",

      // Variant-specific notes
      rules_classic_intro:
        "Scacchi classici con regole standard e controllo di tempo lungo (es. 60 minuti a testa). Si applicano tutte le patte standard: stallo, tripla ripetizione, materiale insufficiente e regola delle 50 mosse.",
      rules_blitz_intro:
        "Blitz con controllo di tempo molto breve (es. 5 minuti a testa). Regole standard. Se finisce il tempo, si perde (a meno che l'avversario non abbia materiale per matto).",
      rules_rapid_intro:
        "Rapid con controllo di tempo moderato (es. 10–15 minuti a testa). Stesse regole, ritmo più veloce e gestione del tempo fondamentale.",
      rules_50move_intro:
        "Si applicano le regole standard. Inoltre, se per 50 mosse per parte (100 mezze mosse) non avviene alcuna mossa di pedone né una presa, la partita è patta automaticamente (regola delle 50 mosse).",

      hint_move_from_to: "Mossa {{from}} → {{to}}",
      hint_castle_short: "Arrocco corto: mette il re al sicuro rapidamente",
      hint_castle_long: "Arrocco lungo: rafforza il centro e collega le torri",
      hint_promotion:
        "Minaccia di promozione del pedone: punta a promuovere per vantaggio materiale",
      hint_capture_queen:
        "Catturare la Donna avversaria: enorme guadagno materiale",
      hint_capture_rook:
        "Catturare la Torre avversaria: buon guadagno materiale",
      hint_capture_piece: "Cattura favorevole",
      hint_capture_with_check: "Cattura con scacco: doppio vantaggio",
      hint_give_check: "Dare scacco: costringe a difendersi",
      hint_improve:
        "Migliorare la posizione: attivare i pezzi e controllare le case chiave",
      hint_calculating: "Calcolo in corso...",
      hint_no_move: "Nessun suggerimento disponibile",
      loading_engine: "Caricamento motore…",

      game_turn: "Tocca a {{player}}",
      game_score: "Punteggio",
      game_restart: "Ricomincia",
      game_rules: "Regole",
      game_hint: "Suggerimento",
      player1: "Bianchi",
      player2: "Neri",
      player1_genitive: "Bianchi",
      player2_genitive: "Neri",
      game_over_player_wins: "Ha vinto {{player}}!",
      game_over_draw: "Patta!",
      play_again: "Gioca ancora",
      main_menu: "Menu Principale",

      rules_title: "Regole degli {{variant}}",
      rules_section_board: "Scacchiera e setup",
      rules_section_movement: "Movimento",
      rules_section_capture: "Catture e speciali",
      rules_section_king: "Re e arrocco",
      rules_section_win: "Vittoria / Patta",

      settings_title: "Impostazioni",
      settings_language: "Lingua",
      settings_theme: "Tema",
      settings_theme_light: "Chiaro",
      settings_theme_dark: "Scuro",
      settings_theme_system: "Sistema",
      settings_feedback: "Invia feedback",
      settings_rate_app: "Valuta l'app",

      stats_title: "Statistiche",
      stats_total_games: "Partite",
      stats_wins: "Vittorie",
      stats_losses: "Sconfitte",
      stats_draws: "Patte",

      update_title: "Aggiornamento disponibile",
      update_message:
        "Nuova versione disponibile. Consigliato aggiornare per novità e miglioramenti.",
      update_now: "Aggiorna ora",
      update_later: "Più tardi",
    },
  },
  pt: {
    translation: {
      home_title: "Xadrez Pro",
      home_play_button: "Jogar",
      home_settings_button: "Configurações",
      home_game_mode: "Modo de jogo",
      home_difficulty: "Dificuldade",
      home_variant: "Variante",
      variant_chess: "Xadrez",
      variant_classic: "Clássico",
      variant_blitz: "Blitz",
      variant_rapid: "Rápido",
      variant_50move: "Regra das 50 jogadas",
      mode_2p: "2 Jogadores",
      mode_ai: "vs IA",

      difficulty_easy: "Fácil",
      difficulty_medium: "Médio",
      difficulty_hard: "Difícil",
      difficulty_beginner: "Iniciante",
      difficulty_casual: "Casual",
      difficulty_club: "Clube",
      difficulty_expert: "Especialista",
      difficulty_grandmaster: "Grande Mestre",

      // Variant-specific notes
      rules_classic_intro:
        "Xadrez clássico com regras padrão e controle de tempo longo (ex.: 60 minutos por lado). Valem os empates padrão: afogamento, tripla repetição, material insuficiente e a regra das 50 jogadas.",
      rules_blitz_intro:
        "Blitz com controle de tempo muito curto (ex.: 5 minutos por lado). Regras padrão. Se o tempo acabar, você perde (a menos que o adversário não tenha material de mate).",
      rules_rapid_intro:
        "Rápido com controle de tempo moderado (ex.: 10–15 minutos por lado). Mesmas regras, ritmo mais acelerado e gestão do tempo essencial.",
      rules_50move_intro:
        "Aplicam-se as regras padrão. Além disso, se por 50 lances de cada lado (100 semijogadas) não houver movimento de peão nem captura, a partida empata automaticamente (regra das 50 jogadas).",

      hint_move_from_to: "Lance {{from}} → {{to}}",
      hint_castle_short: "Roque curto: coloca o rei em segurança rapidamente",
      hint_castle_long: "Roque longo: reforça o centro e conecta as torres",
      hint_promotion:
        "Ameaça de promoção do peão: busque promover para ganhar material",
      hint_capture_queen: "Capturar a dama adversária: enorme ganho material",
      hint_capture_rook: "Capturar a torre adversária: bom ganho material",
      hint_capture_piece: "Captura favorável",
      hint_capture_with_check: "Captura com xeque: dupla vantagem",
      hint_give_check: "Dar xeque: força resposta",
      hint_improve:
        "Melhorar a posição: ativar as peças e controlar casas-chave",
      hint_calculating: "Calculando...",
      hint_no_move: "Nenhuma dica disponível",
      loading_engine: "Carregando motor…",

      game_turn: "Vez de {{player}}",
      game_score: "Pontuação",
      game_restart: "Reiniciar",
      game_rules: "Regras",
      game_hint: "Dica",
      player1: "Brancas",
      player2: "Pretas",
      player1_genitive: "Brancas",
      player2_genitive: "Pretas",
      game_over_player_wins: "{{player}} venceram!",
      game_over_draw: "Empate!",
      play_again: "Jogar novamente",
      main_menu: "Menu Principal",

      rules_title: "Regras de {{variant}}",
      rules_section_board: "Tabuleiro e setup",
      rules_section_movement: "Movimento",
      rules_section_capture: "Capturas e especiais",
      rules_section_king: "Rei e roque",
      rules_section_win: "Vitória / Empate",

      settings_title: "Configurações",
      settings_language: "Idioma",
      settings_theme: "Tema",
      settings_theme_light: "Claro",
      settings_theme_dark: "Escuro",
      settings_theme_system: "Sistema",
      settings_feedback: "Enviar feedback",
      settings_rate_app: "Avaliar app",

      stats_title: "Estatísticas",
      stats_total_games: "Partidas",
      stats_wins: "Vitórias",
      stats_losses: "Derrotas",
      stats_draws: "Empates",

      update_title: "Atualização disponível",
      update_message:
        "Nova versão disponível. Recomendamos atualizar para novos recursos e melhorias.",
      update_now: "Atualizar agora",
      update_later: "Mais tarde",
    },
  },
  fr: {
    translation: {
      home_title: "Échecs Pro",
      home_play_button: "Jouer",
      home_settings_button: "Paramètres",
      home_game_mode: "Mode de jeu",
      home_difficulty: "Difficulté",
      home_variant: "Variante",
      variant_chess: "Échecs",
      variant_classic: "Classique",
      variant_blitz: "Blitz",
      variant_rapid: "Rapides",
      variant_50move: "Règle des 50 coups",
      mode_2p: "2 Joueurs",
      mode_ai: "vs IA",
      difficulty_easy: "Facile",
      difficulty_medium: "Moyen",
      difficulty_hard: "Difficile",
      difficulty_beginner: "Débutant",
      difficulty_casual: "Détente",
      difficulty_club: "Club",
      difficulty_expert: "Expert",
      difficulty_grandmaster: "Grand maître",

      // Variant-specific notes
      rules_classic_intro:
        "Échecs classiques avec règles standard et contrôle long (p. ex. 60 minutes par camp). Nuls standards applicables : pat, triple répétition, matériel insuffisant et règle des 50 coups.",
      rules_blitz_intro:
        "Blitz avec contrôle très court (p. ex. 5 minutes par camp). Règles standard. Si votre temps expire, vous perdez (sauf matériel insuffisant chez l’adversaire).",
      rules_rapid_intro:
        "Parties rapides avec contrôle modéré (p. ex. 10–15 minutes par camp). Même règles, rythme plus soutenu et gestion du temps cruciale.",
      rules_50move_intro:
        "Règles standard applicables. De plus, si pendant 50 coups de chaque côté (100 demi-coups) aucun pion ne bouge et aucune pièce n’est prise, la partie est nulle automatiquement (règle des 50 coups).",

      hint_move_from_to: "Coup {{from}} → {{to}}",
      hint_castle_short: "Petit roque : met rapidement le roi en sécurité",
      hint_castle_long: "Grand roque : renforce le centre et relie les tours",
      hint_promotion:
        "Menace de promotion du pion : viser la promotion pour l’avantage matériel",
      hint_capture_queen: "Prendre la dame adverse : énorme gain matériel",
      hint_capture_rook: "Prendre la tour adverse : bon gain matériel",
      hint_capture_piece: "Prise favorable",
      hint_capture_with_check: "Prise avec échec : double avantage",
      hint_give_check: "Donner échec : force une réponse",
      hint_improve:
        "Améliorer la position : activer les pièces et contrôler les cases clés",
      hint_calculating: "Calcul en cours...",
      hint_no_move: "Aucune suggestion disponible",
      loading_engine: "Chargement du moteur…",

      game_turn: "Au tour des {{player}}",
      game_score: "Score",
      game_restart: "Recommencer",
      game_rules: "Règles",
      game_hint: "Indice",
      player1: "Blancs",
      player2: "Noirs",
      player1_genitive: "Blancs",
      player2_genitive: "Noirs",
      game_over_player_wins: "Les {{player}} ont gagné !",
      game_over_draw: "Égalité !",
      play_again: "Rejouer",
      main_menu: "Menu principal",

      rules_title: "Règles des {{variant}}",
      rules_section_board: "Plateau et mise en place",
      rules_section_movement: "Déplacement",
      rules_section_capture: "Prises & spéciaux",
      rules_section_king: "Roi & roque",
      rules_section_win: "Gain / Nul",

      settings_title: "Paramètres",
      settings_language: "Langue",
      settings_theme: "Thème",
      settings_theme_light: "Clair",
      settings_theme_dark: "Sombre",
      settings_theme_system: "Système",
      settings_feedback: "Envoyer un feedback",
      settings_rate_app: "Noter l'application",

      stats_title: "Statistiques",
      stats_total_games: "Parties",
      stats_wins: "Victoires",
      stats_losses: "Défaites",
      stats_draws: "Nuls",

      update_title: "Mise à jour disponible",
      update_message:
        "Nouvelle version disponible. Recommandé de mettre à jour pour des améliorations.",
      update_now: "Mettre à jour",
      update_later: "Plus tard",
    },
  },
  de: {
    translation: {
      home_title: "Schach Pro",
      home_play_button: "Starten",
      home_settings_button: "Einstellungen",
      home_game_mode: "Spielmodus",
      home_difficulty: "Schwierigkeit",
      home_variant: "Variante",
      variant_chess: "Schach",
      variant_classic: "Klassisch",
      variant_blitz: "Blitz",
      variant_rapid: "Schnellschach",
      variant_50move: "50-Züge-Regel",
      mode_2p: "2 Spieler",
      mode_ai: "vs KI",
      difficulty_easy: "Einfach",
      difficulty_medium: "Mittel",
      difficulty_hard: "Schwer",
      difficulty_beginner: "Anfänger",
      difficulty_casual: "Casual",
      difficulty_club: "Vereinsspieler",
      difficulty_expert: "Experte",
      difficulty_grandmaster: "Großmeister",

      // Variant-specific notes
      rules_classic_intro:
        "Klassisches Schach mit Standardregeln und langem Zeitkontrollformat (z. B. 60 Minuten pro Seite). Standard-Remisen gelten: Patt, dreifache Stellungswiederholung, unzureichendes Material und die 50-Züge-Regel.",
      rules_blitz_intro:
        "Blitzschach mit sehr kurzer Bedenkzeit (z. B. 5 Minuten). Standardregeln. Läuft die Zeit ab, verliert man (außer der Gegner hat kein Mattmaterial).",
      rules_rapid_intro:
        "Schnellschach mit moderater Bedenkzeit (z. B. 10–15 Minuten). Gleiche Regeln, höheres Tempo und wichtiges Zeitmanagement.",
      rules_50move_intro:
        "Standardregeln gelten. Zusätzlich gilt: Wenn 50 Züge je Seite (100 Halbschritte) ohne Bauernzug und ohne Schlagfall vergehen, ist die Partie automatisch remis (50-Züge-Regel).",

      hint_move_from_to: "Zug {{from}} → {{to}}",
      hint_castle_short:
        "Kurze Rochade – bringt den König schnell in Sicherheit",
      hint_castle_long:
        "Lange Rochade – stärkt das Zentrum und verbindet die Türme",
      hint_promotion:
        "Bauernumwandlungs-Drohung – auf Materialvorteil abzielen",
      hint_capture_queen:
        "Die gegnerische Dame schlagen – riesiger Materialgewinn",
      hint_capture_rook:
        "Den gegnerischen Turm schlagen – guter Materialgewinn",
      hint_capture_piece: "Günstige Schlagnahme",
      hint_capture_with_check: "Schlagen mit Schach – doppelter Vorteil",
      hint_give_check: "Schach geben – zwingt zur Antwort",
      hint_improve:
        "Stellung verbessern: Figuren aktivieren und Schlüsselfelder kontrollieren",
      hint_calculating: "Berechnung läuft...",
      hint_no_move: "Keine Empfehlung verfügbar",
      loading_engine: "Engine wird geladen…",

      game_turn: "{{player}} ist am Zug",
      game_score: "Punktestand",
      game_restart: "Neustart",
      game_rules: "Regeln",
      game_hint: "Hinweis",
      player1: "Weiß",
      player2: "Schwarz",
      player1_genitive: "Weiß",
      player2_genitive: "Schwarz",
      game_over_player_wins: "{{player}} hat gewonnen!",
      game_over_draw: "Unentschieden!",
      play_again: "Nochmal spielen",
      main_menu: "Hauptmenü",

      rules_title: "Regeln: {{variant}}",
      rules_section_board: "Brett & Aufstellung",
      rules_section_movement: "Züge",
      rules_section_capture: "Schlagen & Besonderes",
      rules_section_king: "König & Rochade",
      rules_section_win: "Sieg / Remis",

      settings_title: "Einstellungen",
      settings_language: "Sprache",
      settings_theme: "Thema",
      settings_theme_light: "Hell",
      settings_theme_dark: "Dunkel",
      settings_theme_system: "System",
      settings_feedback: "Feedback senden",
      settings_rate_app: "App bewerten",

      stats_title: "Statistiken",
      stats_total_games: "Spiele gesamt",
      stats_wins: "Siege",
      stats_losses: "Niederlagen",
      stats_draws: "Remis",

      update_title: "Update verfügbar",
      update_message:
        "Neue Version verfügbar. Update empfohlen für neue Funktionen und Verbesserungen.",
      update_now: "Jetzt aktualisieren",
      update_later: "Später",
    },
  },
  zh: {
    translation: {
      home_title: "国际象棋 Pro",
      home_play_button: "开始游戏",
      home_settings_button: "设置",
      home_game_mode: "游戏模式",
      home_difficulty: "难度",
      home_variant: "对局类型",
      variant_chess: "国际象棋",
      variant_classic: "经典",
      variant_blitz: "快棋",
      variant_rapid: "快快棋",
      variant_50move: "50步规则",
      mode_2p: "双人对弈",
      mode_ai: "对战AI",
      difficulty_easy: "简单",
      difficulty_medium: "中等",
      difficulty_hard: "困难",
      difficulty_beginner: "初级",
      difficulty_casual: "休闲",
      difficulty_club: "俱乐部",
      difficulty_expert: "专家",
      difficulty_grandmaster: "特级大师",

      // Variant-specific notes
      rules_classic_intro:
        "经典规则，通常采用较长用时（如每方60分钟）。适用所有常见和棋条件：逼和、三次重复、子力不足，以及50步规则。",
      rules_blitz_intro:
        "快棋（Blitz），每方用时很短（如5分钟）。规则不变；若你的时间耗尽则判负（除非对手子力不足以将死）。",
      rules_rapid_intro:
        "快快棋（Rapid），每方用时中等（如10–15分钟）。规则同经典棋，但节奏更快，需要良好的时间管理。",
      rules_50move_intro:
        "采用标准规则。此外，若双方各50步（共100个半回合）内没有兵的移动且没有吃子，比赛自动判为和棋（50步规则）。",

      hint_move_from_to: "走法 {{from}} → {{to}}",
      hint_castle_short: "短易位：快速把国王转移到安全位置",
      hint_castle_long: "长易位：巩固中心并连通车",
      hint_promotion: "兵升变威胁：争取升变以获取子力优势",
      hint_capture_queen: "吃对方皇后：巨大的子力收益",
      hint_capture_rook: "吃对方车：可观的子力收益",
      hint_capture_piece: "有利的吃子",
      hint_capture_with_check: "吃子并将军：双重收益",
      hint_give_check: "将军：迫使对手应对",
      hint_improve: "改善位置：激活子力并控制关键格",
      hint_calculating: "正在计算…",
      hint_no_move: "暂无建议",
      loading_engine: "正在加载引擎…",

      game_turn: "轮到{{player}}",
      game_score: "比分",
      game_restart: "重新开始",
      game_rules: "规则",
      game_hint: "提示",
      player1: "白方",
      player2: "黑方",
      player1_genitive: "白方",
      player2_genitive: "黑方",
      game_over_player_wins: "{{player}}获胜！",
      game_over_draw: "平局！",
      play_again: "再来一局",
      main_menu: "主菜单",

      rules_title: "{{variant}}规则",
      rules_section_board: "棋盘与布局",
      rules_section_movement: "走法",
      rules_section_capture: "吃子与特殊规则",
      rules_section_king: "国王与王车易位",
      rules_section_win: "胜负 / 和棋",

      settings_title: "设置",
      settings_language: "语言",
      settings_theme: "主题",
      settings_theme_light: "浅色",
      settings_theme_dark: "深色",
      settings_theme_system: "系统",
      settings_feedback: "发送反馈",
      settings_rate_app: "评价应用",

      stats_title: "统计",
      stats_total_games: "总局数",
      stats_wins: "胜",
      stats_losses: "负",
      stats_draws: "和",

      update_title: "有可用更新",
      update_message: "发现新版本，建议更新以获得新功能和改进。",
      update_now: "立即更新",
      update_later: "稍后",
    },
  },
};

const deviceLanguage = Localization.getLocales()[0]?.languageCode;

i18next.use(initReactI18next).init({
  resources,
  lng: deviceLanguage ?? undefined,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  compatibilityJSON: "v4",
});

export default i18next;
