import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameEngineService } from './services/game-engine';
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
    private gameService: GameEngineService
  ) {}

  activeSettingsTab: string = 'global_resources';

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
  gameState: 'MAIN_MENU' | 'CHAR_SELECT' | 'CHAPTER_SELECT' | 'LEVEL_SELECT' | 'PLAYING' | 'SETTINGS' = 'MAIN_MENU';
  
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

  ngOnInit() {
    this.gameService.startLevel1().subscribe({
      next: (res) => {
        this.currentMessage = "> Server Connected. Dungeon Environment Initialized!";
      },
      error: (err) => {
        this.currentMessage = "> ERROR: Cannot connect to Backend. Is Spring Boot running?";
      }
    });
  }

  // ================= CÁC HÀM CHUYỂN MÀN HÌNH =================
  startGame() {
    this.gameState = 'CHAR_SELECT';
  }

  chooseCharacter(charName: string) {
    this.selectedChar = charName;
    this.gameState = 'CHAPTER_SELECT';
  }

  chooseChapter(chapId: number) {
    this.selectedChapter = chapId;
    this.gameState = 'LEVEL_SELECT'; 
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
    let prefix = 'pink';
    if (this.selectedChar === 'Owlet_Monster') prefix = 'owlet';
    if (this.selectedChar === 'Dude_Monster') prefix = 'dude';
    return `${prefix}-${this.charAnimState}`; 
  }

  getStaticCharacterClass() {
    let prefix = 'pink';
    if (this.selectedChar === 'Owlet_Monster') prefix = 'owlet';
    if (this.selectedChar === 'Dude_Monster') prefix = 'dude';
    return `${prefix}-idle`; 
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