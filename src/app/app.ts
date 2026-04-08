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

  gameState: 'CHAR_SELECT' | 'LEVEL_SELECT' | 'PLAYING' = 'CHAR_SELECT';
  selectedChar: string = '';
  currentLevel: number = 1;
  playerPos: number = 0;
  
  charAnimState: 'idle' | 'run' | 'hurt' = 'idle'; 
  
  isWaitingForQuery: boolean = true;
  quaiVatData: any[] = [];
  
  currentMessage: string = "Dungeon OS initialized.. Ready for commands!";

  sqlKeywords: string[] = ['SELECT', 'FROM', 'WHERE', 'UPDATE', 'SET', 'INSERT', 'INTO', 'VALUES', 'DELETE', 'AND', 'OR'];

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

  chooseCharacter(charName: string) {
    this.selectedChar = charName;
    this.gameState = 'LEVEL_SELECT';
  }

  chooseLevel(level: number) {
    this.currentLevel = level;
    this.gameState = 'PLAYING';
  }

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

  onExecute(command: string) {
    let cmd = command.trim();
    if (!cmd) return;
    
    this.currentMessage = `> ${cmd}`;
    this.isWaitingForQuery = true;
    this.charAnimState = 'run'; 

    this.gameService.executeSql(cmd).subscribe({
      next: (res: any) => {
        this.isWaitingForQuery = false;
        
        if (res.dataTable && res.dataTable.length > 0) {
           this.quaiVatData = res.dataTable; 
        }
        
        if (res.message) {
           this.currentMessage = res.message;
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

  formatLog(log: string): SafeHtml {
    if (log.includes('ERROR:')) {
      let errorLog = `<span style="color: #ff5555;">${log}</span>`;
      return this.sanitizer.bypassSecurityTrustHtml(errorLog);
    }
    
    if (log.startsWith('System') || log.startsWith('>>') || log.startsWith('> Server') || log.startsWith('Dungeon') || log.startsWith('Welcome')) {
      let sysLog = `<span style="color: #00aa00;">${log}</span>`;
      return this.sanitizer.bypassSecurityTrustHtml(sysLog);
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