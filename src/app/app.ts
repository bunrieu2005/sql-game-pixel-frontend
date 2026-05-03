import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameEngineService } from './services/game-engine';
import { CharacterService, PlayerService, PlayerProfile } from './services/character.service';
import { Phase2Service, Character, ShopCharacter, Skin, DailyQuest, Achievement, LeaderboardEntry, Inventory } from './services/phase2.service';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent implements OnInit {
  
  constructor(
    private sanitizer: DomSanitizer,
    private gameService: GameEngineService,
    private charService: CharacterService,
    private playerService: PlayerService,
    private phase2: Phase2Service
  ) {}

  activeSettingsTab: string = 'global_resources';

  // ================= PHASE 2: SHOP & SOCIAL =================
  activeShopTab: 'characters' | 'skins' | 'items' | 'inventory' = 'characters';
  shopCharacters: ShopCharacter[] = [];
  shopSkins: Skin[] = [];
  shopItems: any[] = [];
  inventory: Inventory | null = null;
  dailyQuests: DailyQuest[] = [];
  achievements: Achievement[] = [];
  leaderboard: LeaderboardEntry[] = [];
  selectedShopChar: ShopCharacter | null = null;
  shopMsg: string = '';
  questMsg: string = '';
  achievementMsg: string = '';
  sortLeaderboard: 'gold' | 'levels' = 'gold';

  openSettings() {
    this.gameState = 'SETTINGS';
  }
  
  closeSettings() {
    this.gameState = 'MAIN_MENU';
  }
  // ================= QUẢN LÝ POPUP GIỚI THIỆU =================
  showIntro: boolean = true; // Để true để vừa mở web là hiện luôn

  openIntro() {
    this.showIntro = true;
  }

  closeIntro() {
    this.showIntro = false;
  }

  // ================= 1. QUẢN LÝ LUỒNG MÀN HÌNH =================
  gameState: 'MAIN_MENU' | 'CHAR_SELECT' | 'CHAPTER_SELECT' | 'LEVEL_SELECT' | 'PLAYING' | 'SETTINGS' | 'SHOP' | 'QUESTS' | 'ACHIEVEMENTS' | 'LEADERBOARD' = 'MAIN_MENU';
  
  selectedChar: string = '';
  selectedChapter: number = 1;
  currentLevel: number = 1;
  
  // ================= 2. QUẢN LÝ POPUP & NHIỆM VỤ =================
  showDialogue: boolean = false; 
  showWinPopup: boolean = false; 

  currentQuest = {
    npcName: "",
    npcAvatar: "",
    dialogueText: "",
    taskDesc: ""
  };

  // ================= 3. QUẢN LÝ DATA & NHÂN VẬT =================
  charAnimState: 'idle' | 'run' | 'hurt' = 'idle';
  isWaitingForQuery: boolean = true;
  quaiVatData: any[] = [];
  currentMessage: string = "Dungeon OS initialized.. Ready for commands!";
  sqlKeywords: string[] = ['SELECT', 'FROM', 'WHERE', 'UPDATE', 'SET', 'INSERT', 'INTO', 'VALUES', 'DELETE', 'AND', 'OR', 'ORDER', 'BY', 'DESC', 'ASC', 'LIMIT'];

  // Player profile (gold)
  playerProfile: PlayerProfile | null = null;

  // Character data — 4 class mới từ backend
  characters: Character[] = [];
  hoveredChar: string | null = null;

  // Map element → icon
  elementIcons: Record<string, string> = {
    fire: '🔥',
    poison: '☠',
    ice: '❄',
    lightning: '⚡'
  };

  get previewChar(): Character {
    const id = this.hoveredChar || this.selectedChar;
    return this.characters.find(c => c.id === id) || this.characters[0];
  }

  getElementIcon(element: string): string {
    return this.elementIcons[element] || '⚔';
  }

  getCharacterSpriteClass(charId: string | null, anim: string): string {
    if (!charId) return 'sprite warrior-idle';
    const spriteMap: Record<string, string> = {
      warrior: 'warrior',
      assassin: 'assassin',
      mage: 'mage',
      marksman: 'marksman',
      // Legacy sprites still supported
      Pink_Monster: 'pink',
      Owlet_Monster: 'owlet',
      Dude_Monster: 'dude'
    };
    const prefix = spriteMap[charId] || 'warrior';
    return `sprite ${prefix}-${anim}`;
  }

  // Chapter data for Quest Board
  chapters = [
    {
      id: 1,
      name: 'TÂN BINH',
      icon: '📖',
      difficulty: 1,
      keywords: ['SELECT', 'WHERE', 'AND', 'OR'],
      totalLevels: 5,
      completedLevels: 0,
      description: 'Học cách truy xuất dữ liệu từ bảng. Tìm hiểu lệnh SELECT và cách lọc dữ liệu với WHERE.',
      colorGradient: 'linear-gradient(135deg, #1a3a5c 0%, #0d2240 100%)',
      unlocked: true
    },
    {
      id: 2,
      name: 'SẮP XẾP',
      icon: '🔢',
      difficulty: 1,
      keywords: ['ORDER BY', 'ASC', 'DESC', 'LIMIT'],
      totalLevels: 5,
      completedLevels: 0,
      description: 'Sắp xếp kết quả truy vấn theo thứ tự tăng/giảm dần. Giới hạn số dòng trả về.',
      colorGradient: 'linear-gradient(135deg, #2a1a5c 0%, #1a0d40 100%)',
      unlocked: false
    },
    {
      id: 3,
      name: 'TỔNG HỢP',
      icon: '📊',
      difficulty: 2,
      keywords: ['COUNT', 'SUM', 'AVG', 'MAX', 'MIN'],
      totalLevels: 5,
      completedLevels: 0,
      description: 'Sử dụng hàm tổng hợp để tính toán, đếm và phân tích dữ liệu trên toàn bộ bảng.',
      colorGradient: 'linear-gradient(135deg, #5c1a3a 0%, #400d24 100%)',
      unlocked: false
    },
    {
      id: 4,
      name: 'NHÓM DỮ LIỆU',
      icon: '🗂️',
      difficulty: 2,
      keywords: ['GROUP BY', 'HAVING', 'DISTINCT'],
      totalLevels: 5,
      completedLevels: 0,
      description: 'Gom nhóm dữ liệu và lọc kết quả theo nhóm. Loại bỏ trùng lặp với DISTINCT.',
      colorGradient: 'linear-gradient(135deg, #1a5c3a 0%, #0d4024 100%)',
      unlocked: false
    },
    {
      id: 5,
      name: 'THAO TÁC',
      icon: '⚡',
      difficulty: 3,
      keywords: ['INSERT', 'UPDATE', 'DELETE'],
      totalLevels: 5,
      completedLevels: 0,
      description: 'Can thiệp trực tiếp vào cơ sở dữ liệu: thêm, sửa, xóa bản ghi. Cẩn thận kẻo xóa nhầm!',
      colorGradient: 'linear-gradient(135deg, #5c3a1a 0%, #40240d 100%)',
      unlocked: false
    },
    {
      id: 6,
      name: 'KẾT HỢP',
      icon: '🔗',
      difficulty: 3,
      keywords: ['JOIN', 'LEFT JOIN', 'INNER JOIN'],
      totalLevels: 5,
      completedLevels: 0,
      description: 'Kết hợp dữ liệu từ nhiều bảng. Truy vấn đa bảng với JOIN — kỹ năng nâng cao.',
      colorGradient: 'linear-gradient(135deg, #5c1a5c 0%, #400d40 100%)',
      unlocked: false
    }
  ];

  // ================= GAME STATE SYNC =================
  private syncWithBackend(res: any) {
    if (res.player) {
      this.currentLevel = res.player.currentLevel || 1;
    }
    if (res.levelProgress && Array.isArray(res.levelProgress)) {
      // levelProgress: [{ level_1: true }, { level_2: false }, ...]
      res.levelProgress.forEach((entry: Record<string, boolean>) => {
        const levelStr = Object.keys(entry)[0];
        const level = parseInt(levelStr.replace('level_', ''));
        const unlocked = entry[levelStr];
        if (level && unlocked) {
          const chapter = this.getChapterForLevel(level);
          if (chapter && chapter <= this.chapters.length) {
            this.chapters[chapter - 1].unlocked = true;
          }
        }
      });
    }
  }

  private getChapterForLevel(level: number): number {
    if (level <= 5) return 1;
    if (level <= 10) return 2;
    if (level <= 15) return 3;
    return 4;
  }

  ngOnInit() {
    // Load characters from backend
    this.charService.getAllCharacters().subscribe({
      next: (chars) => {
        this.characters = chars;
      },
      error: () => {
        this.currentMessage = "> ERROR: Cannot load characters!";
      }
    });

    // Load player profile
    this.playerService.getProfile().subscribe({
      next: (profile) => {
        this.playerProfile = profile;
      },
      error: () => {}
    });

    // Lấy game state từ backend: nếu có progress → dùng, chưa có → init level 1
    this.gameService.getGameState().subscribe({
      next: (res) => {
        if (res.player) {
          this.currentLevel = res.player.currentLevel || 1;
        }
        this.syncWithBackend(res);
        this.currentMessage = "> Server Connected. Dungeon OS Ready!";
      },
      error: () => {
        // Backend chưa chạy → fallback: init local
        this.gameService.startLevel1().subscribe({
          next: () => { this.currentMessage = "> Local Mode: Server offline."; },
          error: () => { this.currentMessage = "> ERROR: Cannot connect to Backend."; }
        });
      }
    });
  }

  // ================= PHASE 2: SHOP =================
  openShop() {
    this.gameState = 'SHOP';
    this.shopMsg = '';
    this.phase2.getShopCharacters().subscribe({
      next: (chars) => { this.shopCharacters = chars; },
      error: () => { this.shopMsg = 'Không tải được dữ liệu shop!'; }
    });
    this.phase2.getItems().subscribe({
      next: (items) => { this.shopItems = items; },
      error: () => {}
    });
    this.phase2.getInventory().subscribe({
      next: (inv) => { this.inventory = inv; },
      error: () => {}
    });
    this.selectedShopChar = this.shopCharacters.find(c => c.id === this.selectedChar) || this.shopCharacters[0] || null;
    this.loadShopSkins();
  }

  loadShopSkins() {
    if (this.selectedShopChar) {
      this.phase2.getSkins(this.selectedShopChar.id).subscribe({
        next: (skins) => { this.shopSkins = skins; },
        error: () => {}
      });
    }
  }

  selectShopChar(char: ShopCharacter) {
    this.selectedShopChar = char;
    this.shopMsg = '';
    this.loadShopSkins();
  }

  doBuyCharacter() {
    if (!this.selectedShopChar) return;
    this.phase2.buyCharacter('player1', this.selectedShopChar.id).subscribe({
      next: (res) => {
        this.shopMsg = res.message || 'Mua thành công!';
        if (res.message?.includes('thành công')) {
          this.phase2.getShopCharacters().subscribe({
            next: (chars) => {
              this.shopCharacters = chars;
              this.selectedShopChar = chars.find(c => c.id === this.selectedShopChar!.id) || null;
            }
          });
          this.playerService.getProfile().subscribe({ next: p => this.playerProfile = p });
        }
      },
      error: () => { this.shopMsg = 'Lỗi khi mua nhân vật!'; }
    });
  }

  doBuySkin(skin: Skin) {
    this.phase2.buySkin('player1', skin.id).subscribe({
      next: (res) => {
        this.shopMsg = res.message || 'Mua thành công!';
        if (res.message?.includes('thành công')) {
          this.loadShopSkins();
          this.phase2.getInventory().subscribe({ next: i => this.inventory = i });
          this.playerService.getProfile().subscribe({ next: p => this.playerProfile = p });
        }
      },
      error: () => { this.shopMsg = 'Lỗi khi mua skin!'; }
    });
  }

  doBuyItem(itemId: string, price: number) {
    this.phase2.buyItem('player1', itemId, 1).subscribe({
      next: (res) => {
        this.shopMsg = res.message || 'Mua thành công!';
        if (res.message?.includes('thành công')) {
          this.phase2.getItems().subscribe({ next: i => this.shopItems = i });
          this.phase2.getInventory().subscribe({ next: inv => this.inventory = inv });
          this.playerService.getProfile().subscribe({ next: p => this.playerProfile = p });
        }
      },
      error: () => { this.shopMsg = 'Lỗi khi mua vật phẩm!'; }
    });
  }

  // ================= PHASE 2: DAILY QUESTS =================
  openQuests() {
    this.gameState = 'QUESTS';
    this.questMsg = '';
    this.phase2.getDailyQuests().subscribe({
      next: (quests) => { this.dailyQuests = quests; },
      error: () => { this.questMsg = 'Không tải được nhiệm vụ!'; }
    });
  }

  doClaimQuest(questId: string) {
    this.phase2.claimQuest('player1', questId).subscribe({
      next: (res) => {
        this.questMsg = res.message || '';
        this.phase2.getDailyQuests().subscribe({
          next: (q) => { this.dailyQuests = q; }
        });
        this.playerService.getProfile().subscribe({ next: p => this.playerProfile = p });
      },
      error: () => { this.questMsg = 'Lỗi khi nhận thưởng!'; }
    });
  }

  // ================= PHASE 2: ACHIEVEMENTS =================
  openAchievements() {
    this.gameState = 'ACHIEVEMENTS';
    this.achievementMsg = '';
    this.phase2.getAchievements().subscribe({
      next: (achs) => { this.achievements = achs; },
      error: () => { this.achievementMsg = 'Không tải được thành tựu!'; }
    });
  }

  getAchievedCount(): number {
    return this.achievements.filter(a => a.unlocked).length;
  }

  // ================= PHASE 2: LEADERBOARD =================
  openLeaderboard() {
    this.gameState = 'LEADERBOARD';
    this.phase2.getLeaderboard(this.sortLeaderboard).subscribe({
      next: (lb) => { this.leaderboard = lb; },
      error: () => {}
    });
  }

  switchLeaderboardSort(sort: 'gold' | 'levels') {
    this.sortLeaderboard = sort;
    this.phase2.getLeaderboard(sort).subscribe({
      next: (lb) => { this.leaderboard = lb; },
      error: () => {}
    });
  }

  // ================= HELPER =================
  closePhase2() {
    this.gameState = 'MAIN_MENU';
  }

  // ================= LEVEL DATA PER CHAPTER =================
  // Returns level list for the currently selected chapter
  get currentChapterLevels() {
    const chapterLevels: Record<number, any[]> = {
      1: [
        {
          id: 1, name: 'Mở Phong Ấn',
          sqlTemplate: 'SELECT * FROM ???',
          sqlKeywords: ['SELECT', '*'],
          hint: 'Dùng SELECT * để lấy toàn bộ cột từ bảng QUAIVAT.',
          lore: '"Có gì trong bảng QUAIVAT kia? Xem nhanh đi!" — Chỉ Huy Râu Trắng',
          color: '#3a8fd4', keyword: 'SELECT'
        },
        {
          id: 2, name: 'Lọc Chiến Trường',
          sqlTemplate: 'SELECT * FROM ??? WHERE ??? = ???',
          sqlKeywords: ['SELECT', 'WHERE'],
          hint: 'Dùng WHERE để lọc quái vật có level > 5.',
          lore: '"Chỉ cần kẻ mạnh. Lọc hết những con yếu ra!" — Chỉ Huy Râu Trắng',
          color: '#d4a33a', keyword: 'WHERE'
        },
        {
          id: 3, name: 'Kết Hợp Lưỡi Kiếm',
          sqlTemplate: 'SELECT ??? FROM ??? WHERE ??? AND ???',
          sqlKeywords: ['WHERE', 'AND'],
          hint: 'Kết hợp nhiều điều kiện với AND để lọc chính xác hơn.',
          lore: '"Mạnh VÀ có phép thuật... Đó mới là đối thủ xứng tầm." — Chỉ Huy Râu Trắng',
          color: '#d4a33a', keyword: 'AND/OR'
        },
        {
          id: 4, name: 'Gọi Tên Chính Xác',
          sqlTemplate: 'SELECT ??? FROM ??? WHERE ??? LIKE ???',
          sqlKeywords: ['WHERE', 'LIKE'],
          hint: 'Dùng LIKE với % để tìm tên chứa ký tự bất kỳ.',
          lore: '"Tìm những con có \'Rồng\' trong tên...%Rồng%..." — Chỉ Huy Râu Trắng',
          color: '#d4a33a', keyword: 'LIKE'
        },
        {
          id: 5, name: 'Sắp Xếp Đội Hình',
          sqlTemplate: 'SELECT ??? FROM ??? ORDER BY ??? ???',
          sqlKeywords: ['ORDER BY', 'ASC', 'DESC'],
          hint: 'Dùng ORDER BY để sắp xếp kết quả tăng dần hoặc giảm dần.',
          lore: '"Xếp quái vật theo sức mạnh. Ai mạnh nhất?" — Chỉ Huy Râu Trắng',
          color: '#d4a33a', keyword: 'ORDER BY'
        }
      ],
      2: [
        { id: 1, name: 'Giới Hạn Sức Mạnh', sqlTemplate: 'SELECT * FROM ??? LIMIT ???', sqlKeywords: ['LIMIT'], hint: 'Dùng LIMIT để giới hạn số dòng trả về.', lore: '"Chỉ lấy 10 con mạnh nhất thôi."', color: '#a855f7', keyword: 'LIMIT' },
        { id: 2, name: 'Giá Trị Duy Nhất', sqlTemplate: 'SELECT ??? ??? FROM ???', sqlKeywords: ['DISTINCT'], hint: 'Dùng DISTINCT để loại bỏ kết quả trùng lặp.', lore: '"Những loại quái nào tồn tại trong dungeon này?"', color: '#a855f7', keyword: 'DISTINCT' },
        { id: 3, name: 'Bỏ Qua Kẻ Thù', sqlTemplate: 'SELECT ??? FROM ??? OFFSET ???', sqlKeywords: ['OFFSET'], hint: 'Dùng OFFSET để bỏ qua một số dòng đầu tiên.', lore: '"Bỏ qua 5 con yếu nhất. Chỉ cần tinh nhuệ."', color: '#a855f7', keyword: 'OFFSET' },
        { id: 4, name: 'So Sánh Các Giới Hạn', sqlTemplate: 'SELECT * FROM ??? LIMIT ??? OFFSET ???', sqlKeywords: ['LIMIT', 'OFFSET'], hint: 'Kết hợp LIMIT và OFFSET để phân trang kết quả.', lore: '"Từ dòng 6 đến 10, lấy cho ta!"', color: '#a855f7', keyword: 'PAGINATION' },
        { id: 5, name: 'Bài Kiểm Tra Cuối Chương', sqlTemplate: 'SELECT ??? FROM ??? WHERE ??? ORDER BY ??? LIMIT ???', sqlKeywords: ['SELECT', 'WHERE', 'ORDER BY', 'LIMIT'], hint: 'Kết hợp tất cả: lọc, sắp xếp và giới hạn.', lore: '"Tân binh, cho ta thấy tất cả những gì ngươi học được!"', color: '#a855f7', keyword: 'CHALLENGE' }
      ],
      3: [
        { id: 1, name: 'Đếm Số Quái Vật', sqlTemplate: 'SELECT ???(???) FROM ???', sqlKeywords: ['COUNT'], hint: 'Dùng COUNT(*) để đếm tổng số bản ghi.', lore: '"Có bao nhiêu con quái đang ẩn náu trong dungeon?"', color: '#e05c5c', keyword: 'COUNT' },
        { id: 2, name: 'Tổng Sức Mạnh', sqlTemplate: 'SELECT ???(???) FROM ???', sqlKeywords: ['SUM'], hint: 'Dùng SUM() để tính tổng giá trị một cột số.', lore: '"Tổng sức mạnh của lũ quái này là bao nhiêu?"', color: '#e05c5c', keyword: 'SUM' },
        { id: 3, name: 'Sức Mạnh Trung Bình', sqlTemplate: 'SELECT ???(???) FROM ???', sqlKeywords: ['AVG'], hint: 'Dùng AVG() để tính giá trị trung bình.', lore: '"Trung bình một con quái mạnh cỡ nào?"', color: '#e05c5c', keyword: 'AVG' },
        { id: 4, name: 'Cực Đoan Của Quái Vật', sqlTemplate: 'SELECT ???(???) FROM ???', sqlKeywords: ['MAX', 'MIN'], hint: 'Dùng MAX() và MIN() để tìm giá trị lớn nhất và nhỏ nhất.', lore: '"Con quái mạnh nhất và yếu nhất là ai?"', color: '#e05c5c', keyword: 'MAX/MIN' },
        { id: 5, name: 'Bài Kiểm Tra Cuối Chương', sqlTemplate: 'SELECT ???(???) FROM ??? WHERE ???', sqlKeywords: ['COUNT', 'SUM', 'AVG', 'WHERE'], hint: 'Kết hợp hàm tổng hợp với WHERE để lọc trước khi tính.', lore: '"Tổng sức mạnh của lũ quái cấp 5 trở lên là bao nhiêu?"', color: '#e05c5c', keyword: 'CHALLENGE' }
      ],
      4: [
        { id: 1, name: 'Gom Nhóm Loài Quái', sqlTemplate: 'SELECT ???, ???(???) FROM ??? GROUP BY ???', sqlKeywords: ['GROUP BY'], hint: 'Dùng GROUP BY để gom nhóm theo giá trị cột.', lore: '"Mỗi loại quái có bao nhiêu thành viên?"', color: '#5c9ee0', keyword: 'GROUP BY' },
        { id: 2, name: 'Lọc Nhóm Yếu', sqlTemplate: 'SELECT ???, ???(???) FROM ??? GROUP BY ??? HAVING ???(???) ??? ???', sqlKeywords: ['GROUP BY', 'HAVING'], hint: 'Dùng HAVING để lọc nhóm sau khi gom.', lore: '"Những loại quái nào có hơn 3 thành viên?"', color: '#5c9ee0', keyword: 'HAVING' },
        { id: 3, name: 'Loại Bỏ Trùng Lặp', sqlTemplate: 'SELECT ??? ??? FROM ???', sqlKeywords: ['DISTINCT'], hint: 'Dùng DISTINCT để lấy danh sách giá trị duy nhất không trùng.', lore: '"Có những loại quái nào tồn tại trong dungeon?"', color: '#5c9ee0', keyword: 'DISTINCT' },
        { id: 4, name: 'Nhóm Nâng Cao', sqlTemplate: 'SELECT ???, ???(???) FROM ??? WHERE ??? GROUP BY ??? HAVING ???(???) ??? ???', sqlKeywords: ['WHERE', 'GROUP BY', 'HAVING'], hint: 'Kết hợp WHERE, GROUP BY và HAVING trong một truy vấn.', lore: '"Những loại quái có level trung bình > 5 và nhiều hơn 1 thành viên?"', color: '#5c9ee0', keyword: 'ADVANCED' },
        { id: 5, name: 'Bài Kiểm Tra Cuối Chương', sqlTemplate: 'SELECT ???, ???(???) FROM ??? WHERE ??? GROUP BY ??? HAVING ???(???) ??? ??? ORDER BY ??? ???', sqlKeywords: ['WHERE', 'GROUP BY', 'HAVING', 'ORDER BY'], hint: 'Kết hợp mọi thứ đã học: lọc, gom nhóm, lọc nhóm, sắp xếp.', lore: '"Tân binh, cho ta thấy bức tranh toàn cảnh về lũ quái này!"', color: '#5c9ee0', keyword: 'CHALLENGE' }
      ],
      5: [
        { id: 1, name: 'Tuyển Quái Vật Mới', sqlTemplate: 'INSERT INTO ??? (???) VALUES (???)', sqlKeywords: ['INSERT'], hint: 'Dùng INSERT để thêm bản ghi mới vào bảng.', lore: '"Một con quái mới vừa xuất hiện! Thêm nó vào danh sách!"', color: '#4caf50', keyword: 'INSERT' },
        { id: 2, name: 'Cập Nhật Sức Mạnh', sqlTemplate: 'UPDATE ??? SET ??? = ??? WHERE ???', sqlKeywords: ['UPDATE'], hint: 'Dùng UPDATE để sửa giá trị cột của bản ghi thỏa điều kiện.', lore: '"Con quái số 3 đã lên cấp! Cập nhật sức mạnh của nó!"', color: '#4caf50', keyword: 'UPDATE' },
        { id: 3, name: 'Xóa Kẻ Thù', sqlTemplate: 'DELETE FROM ??? WHERE ??? = ???', sqlKeywords: ['DELETE'], hint: 'Dùng DELETE để xóa bản ghi thỏa điều kiện.', lore: '"Con quái yếu nhất... Loại bỏ nó khỏi danh sách."', color: '#4caf50', keyword: 'DELETE' },
        { id: 4, name: 'Cập Nhật Hàng Loạt', sqlTemplate: 'UPDATE ??? SET ??? = ??? WHERE ??? IN (???)', sqlKeywords: ['UPDATE', 'IN'], hint: 'Dùng UPDATE với IN để sửa nhiều bản ghi cùng lúc.', lore: '"Tất cả quái cấp 1 đều lên cấp! Cập nhật hàng loạt!"', color: '#4caf50', keyword: 'BATCH' },
        { id: 5, name: 'Bài Kiểm Tra Cuối Chương', sqlTemplate: 'INSERT INTO ??? (???) VALUES (???); UPDATE ??? SET ??? = ??? WHERE ??? = ???; DELETE FROM ??? WHERE ??? = ???', sqlKeywords: ['INSERT', 'UPDATE', 'DELETE'], hint: 'Thực hiện cả ba thao tác: thêm, sửa, xóa.', lore: '"Tân binh, ngươi có đủ can đảm để thao túng dungeon này?"', color: '#4caf50', keyword: 'CHALLENGE' }
      ],
      6: [
        { id: 1, name: 'Kết Nối Hai Bảng', sqlTemplate: 'SELECT ???.???, ???.??? FROM ??? ??? ??? ???.??? = ???.???', sqlKeywords: ['JOIN', 'ON'], hint: 'Dùng INNER JOIN để kết hợp dữ liệu từ hai bảng qua khóa ngoại.', lore: '"Quái vật ở đâu? Ta cần biết cả thông tin dungeon!"', color: '#e07a5f', keyword: 'JOIN' },
        { id: 2, name: 'Giữ Lại Bảng Trái', sqlTemplate: 'SELECT ???.???, ???.??? FROM ??? ??? ??? ???.??? = ???.??? (+)', sqlKeywords: ['LEFT JOIN'], hint: 'Dùng LEFT JOIN để giữ tất cả dòng bảng trái, điền NULL nếu không khớp.', lore: '"Tất cả dungeon, kể cả dungeon không có quái!"', color: '#e07a5f', keyword: 'LEFT JOIN' },
        { id: 3, name: 'Kết Hợp Nhiều Bảng', sqlTemplate: 'SELECT ??? FROM ??? ??? ??? ???.??? = ???.??? ??? ??? ???.??? = ???.???', sqlKeywords: ['JOIN', 'ON'], hint: 'Kết hợp 3 bảng trở lên với nhiều JOIN.', lore: '"Quái nào thuộc dungeon nào, thuộc chủng tộc nào?"', color: '#e07a5f', keyword: 'MULTI-JOIN' },
        { id: 4, name: 'Đặt Bí Danh Bảng', sqlTemplate: 'SELECT a.???, b.??? FROM ??? a ??? ??? b ON a.??? = b.???', sqlKeywords: ['JOIN', 'AS'], hint: 'Dùng alias (a, b) để viết truy vấn ngắn gọn hơn khi JOIN.', lore: '"Đặt bí danh cho bảng... Ngắn gọn mà hiệu quả!"', color: '#e07a5f', keyword: 'ALIAS' },
        { id: 5, name: 'Bài Kiểm Tra Cuối Chương', sqlTemplate: 'SELECT ??? FROM ??? a ??? ??? b ON a.??? = b.??? WHERE a.??? ??? ??? GROUP BY ??? HAVING ???(???) ??? ???', sqlKeywords: ['JOIN', 'WHERE', 'GROUP BY', 'HAVING'], hint: 'Kết hợp JOIN, WHERE, GROUP BY và HAVING trong một truy vấn phức tạp.', lore: '"Tân binh, ngươi đã sẵn sàng kết nối mọi thứ?"', color: '#e07a5f', keyword: 'CHALLENGE' }
      ]
    };
    return chapterLevels[this.selectedChapter] || chapterLevels[1];
  }

  getCompletedLevels() {
    const levels = this.currentChapterLevels;
    return levels.filter(l => l.id < this.currentLevel).length;
  }

  getLevelDepth(): number {
    return ((this.currentLevel - 1) / (this.currentChapterLevels.length)) * 100;
  }

  get currentChapterName() {
    const ch = this.chapters.find(c => c.id === this.selectedChapter);
    return ch ? ch.name : 'TÂN BINH';
  }

  // ================= CÁC HÀM CHUYỂN MÀN HÌNH =================
  startGame() {
    // If character not yet selected, go to char select
    if (!this.selectedChar) {
      this.gameState = 'CHAR_SELECT';
      return;
    }
    this.gameState = 'CHAPTER_SELECT';
  }

  chooseCharacter(charId: string) {
    this.selectedChar = charId;
    this.playerService.selectCharacter(charId).subscribe({
      next: (profile) => {
        this.playerProfile = profile;
        this.gameState = 'CHAPTER_SELECT';
      },
      error: () => {
        // Offline mode: still proceed
        this.gameState = 'CHAPTER_SELECT';
      }
    });
  }

  chooseChapter(chapId: number) {
    this.selectedChapter = chapId;
    this.gameState = 'LEVEL_SELECT';
    // Gọi backend để setup đúng table cho chapter này
    this.gameService.startChapter(chapId).subscribe({
      next: (res) => { /* backend đã setup xong */ },
      error: () => { this.currentMessage = "> ERROR: Failed to load chapter!"; }
    });
  }

  chooseLevel(level: number) {
    this.currentLevel = level;
    this.gameState = 'PLAYING';
    
    if (level === 1) {
      this.currentQuest = {
        npcName: "Chỉ Huy Râu Trắng",
        npcAvatar: "dude-idle",
        dialogueText: "Tân binh! Đội trinh sát vừa mã hóa danh sách quái vật vào bảng QUAIVAT. Ta cần nhìn thấy toàn bộ nội dung của bảng này ngay lập tức. Cậu làm được chứ?",
        taskDesc: "Sử dụng lệnh SELECT để lấy tất cả các cột từ bảng QUAIVAT."
      };
    }
    
    this.showDialogue = true; 
    this.showWinPopup = false;
  }

  // ================= CÁC HÀM XỬ LÝ NÚT BẤM =================
  acceptQuest() {
    this.showDialogue = false; 
  }

  declineQuest() {
    this.gameState = 'CHAPTER_SELECT'; 
  }

  nextLevel() {
    this.showWinPopup = false;
    this.currentLevel++; 
    this.quaiVatData = []; 
    this.isWaitingForQuery = true;
    this.currentMessage = "Dungeon OS Ready...";

    // ================= KỊCH BẢN TỪ LEVEL 2 ĐẾN LEVEL 5 =================
    if (this.currentLevel === 2) {
      this.currentQuest = {
        npcName: "Chỉ Huy Râu Trắng",
        npcAvatar: "dude-idle",
        dialogueText: "Tốt lắm! Nhưng bảng dữ liệu dài dòng quá. Ta chỉ cần biết Tên Quái và Đặc Tính của chúng để rèn vũ khí thôi!",
        taskDesc: "Sử dụng SELECT để lấy 2 cột: TenQuai và DacTinh từ bảng QUAIVAT."
      };
    } 
    else if (this.currentLevel === 3) {
      this.currentQuest = {
        npcName: "Chỉ Huy Râu Trắng",
        npcAvatar: "dude-idle",
        dialogueText: "Báo động khẩn cấp! Có một con quái vật mang mã số 3 vừa xổng chuồng và phá vỡ hệ thống an ninh. Mau tìm hồ sơ của nó!",
        taskDesc: "Sử dụng lệnh WHERE để trích xuất thông tin con quái vật có MaQuai = 3 từ bảng QUAIVAT."
      };
    }
    else if (this.currentLevel === 4) {
      this.currentQuest = {
        npcName: "Chỉ Huy Râu Trắng",
        npcAvatar: "dude-idle",
        dialogueText: "Đội tiên phong chuẩn bị đột kích vào Rừng Sương Mù (Khu Z1). Hãy tìm xem có con quái vật nào ở khu đó mới thức tỉnh (sau năm 2021) không!",
        taskDesc: "Dùng WHERE kết hợp AND để tìm quái vật có MaKhuVuc = 'Z1' VÀ NgayThucTinh > '2021-01-01'."
      };
    }
    else if (this.currentLevel === 5) {
      this.currentQuest = {
        npcName: "Chỉ Huy Râu Trắng",
        npcAvatar: "dude-idle",
        dialogueText: "Kẻ địch đông quá! Ta cần biết con quái vật nào lâu đời nhất (cũ nhất) để đích thân tiêu diệt nó trước.",
        taskDesc: "Dùng ORDER BY sắp xếp NgayThucTinh tăng dần (ASC) và dùng LIMIT 1 để lấy 1 con đầu tiên."
      };
    }
    else if (this.currentLevel > 5) {
      this.currentQuest = {
        npcName: "Chỉ Huy Râu Trắng",
        npcAvatar: "dude-idle",
        dialogueText: "Tuyệt vời! Cậu đã hoàn thành xuất sắc khóa huấn luyện Tân Binh. Cậu đã sẵn sàng cho Chương 2 rồi đấy!",
        taskDesc: "CHƯƠNG 1 HOÀN THÀNH! Hãy bấm nút TỪ CHỐI (hoặc BACK) để quay về màn hình Chọn Chương."
      };
    }

    this.showDialogue = true; 
  }

  // ================= HÀM XỬ LÝ LÕI GAME (GỬI LỆNH) =================
  onExecute(command: string) {
    let cmd = command.trim();
    if (!cmd) return;
    
    this.currentMessage = `> ${cmd}`;
    this.isWaitingForQuery = true;
    this.charAnimState = 'run'; 

    this.gameService.executeSql(cmd).subscribe({
      next: (res: any) => {
        this.isWaitingForQuery = false;

        if (res.dataTable) {
           this.quaiVatData = res.dataTable;
        }

        if (res.message) {
           this.currentMessage = res.message;
        }

        // Đồng bộ state từ backend
        this.syncWithBackend(res);

        if (res.message && res.message.includes('CLEARED')) {
            this.showWinPopup = true;
        }

        if (res.message && res.message.includes('ERROR')) {
            this.charAnimState = 'hurt';
            setTimeout(() => { this.charAnimState = 'idle'; }, 1500);
        } else {
            setTimeout(() => { this.charAnimState = 'idle'; }, 1000);
        }
      },
      error: (err) => {
        this.isWaitingForQuery = false;
        this.currentMessage = `>> NETWORK ERROR: Failed to connect!`;
        this.charAnimState = 'hurt';
        setTimeout(() => { this.charAnimState = 'idle'; }, 1500);
      }
    });
  }

  // ================= CÁC HÀM GIAO DIỆN & TIỆN ÍCH =================
  getCharacterClass() {
    return this.getCharacterSpriteClass(this.selectedChar, this.charAnimState);
  }

  getStaticCharacterClass() {
    return this.getCharacterSpriteClass(this.selectedChar, 'idle');
  }

  formatLog(log: string): SafeHtml {
    if (log.includes('ERROR:')) {
      return this.sanitizer.bypassSecurityTrustHtml(`<span style="color: #ff5555;">${log}</span>`);
    }
    if (log.startsWith('System') || log.startsWith('>>') || log.startsWith('> Server') || log.startsWith('Dungeon')) {
      return this.sanitizer.bypassSecurityTrustHtml(`<span style="color: #00aa00;">${log}</span>`);
    }

    let formattedLog = `<span style="color: #000;">${log}</span>`;
    this.sqlKeywords.forEach(kw => {
      const regex = new RegExp(`\\b${kw}\\b`, 'gi');
      formattedLog = formattedLog.replace(regex, match => `<span style="color: rgb(35, 154, 233); font-weight: bold;">${match}</span>`);
    });
    return this.sanitizer.bypassSecurityTrustHtml(formattedLog);
  }

  onTabPress(event: Event, inputElement: HTMLInputElement) {
    event.preventDefault(); 
    const currentText = inputElement.value;
    const words = currentText.split(' ');
    const lastWord = words[words.length - 1].toUpperCase();

    if (!lastWord) return; 

    const match = this.sqlKeywords.find(kw => kw.startsWith(lastWord));
    if (match) {
      words[words.length - 1] = match;
      inputElement.value = words.join(' ') + ' '; 
    }
  }
}