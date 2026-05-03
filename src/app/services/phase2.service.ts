import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CharacterStats {
  hp: number; mp: number; atk: number; def: number; speed: number; crit: number;
}

export interface Character {
  id: string; name: string; element: string; elementLabel: string; weapon: string;
  description: string; classLabel: string; stats: CharacterStats; avatarColor: string;
}

export interface ShopCharacter extends Character {
  price: number;
  owned: boolean;
  equippedSkinId: string | null;
}

export interface Skin {
  id: string;
  characterId: string;
  name: string;
  color: string;
  price: number;
  description: string;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  goldReward: number;
  claimed: boolean;
  completed: boolean;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  goldReward: number;
  unlocked: boolean;
  unlockedAt: string | null;
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  gold: number;
  levelsCompleted: number;
  selectedCharacterId: string | null;
}

export interface Inventory {
  ownedCharacterIds: string[];
  ownedSkinIds: string[];
  items: Record<string, number>;
}

@Injectable({ providedIn: 'root' })
export class Phase2Service {
  private base = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // ── Shop Characters ────────────────────────────────────────────────────
  getShopCharacters(username = 'player1'): Observable<ShopCharacter[]> {
    return this.http.get<ShopCharacter[]>(`${this.base}/shop/characters?username=${username}`);
  }

  buyCharacter(username: string, characterId: string): Observable<any> {
    return this.http.post(`${this.base}/shop/buy-character?username=${username}`, { characterId });
  }

  // ── Skins ──────────────────────────────────────────────────────────────
  getSkins(characterId: string): Observable<Skin[]> {
    return this.http.get<Skin[]>(`${this.base}/shop/skins/${characterId}`);
  }

  buySkin(username: string, skinId: string): Observable<any> {
    return this.http.post(`${this.base}/shop/buy-skin?username=${username}`, { skinId });
  }

  equipSkin(username: string, characterId: string, skinId: string): Observable<any> {
    return this.http.post(`${this.base}/shop/equip-skin?username=${username}`, { characterId, skinId });
  }

  // ── Items ──────────────────────────────────────────────────────────────
  getItems(): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/shop/items`);
  }

  buyItem(username: string, itemId: string, quantity = 1): Observable<any> {
    return this.http.post(`${this.base}/shop/buy-item?username=${username}`, { itemId, quantity });
  }

  getInventory(username = 'player1'): Observable<Inventory> {
    return this.http.get<Inventory>(`${this.base}/shop/inventory?username=${username}`);
  }

  // ── Daily Quests ──────────────────────────────────────────────────────
  getDailyQuests(username = 'player1'): Observable<DailyQuest[]> {
    return this.http.get<DailyQuest[]>(`${this.base}/quests/daily?username=${username}`);
  }

  claimQuest(username: string, questId: string): Observable<any> {
    return this.http.post(`${this.base}/quests/claim/${questId}?username=${username}`, {});
  }

  // ── Achievements ──────────────────────────────────────────────────────
  getAchievements(username = 'player1'): Observable<Achievement[]> {
    return this.http.get<Achievement[]>(`${this.base}/achievements?username=${username}`);
  }

  checkAchievements(username = 'player1'): Observable<any> {
    return this.http.post(`${this.base}/achievements/check?username=${username}`, {});
  }

  // ── Leaderboard ───────────────────────────────────────────────────────
  getLeaderboard(sortBy = 'gold', limit = 10): Observable<LeaderboardEntry[]> {
    return this.http.get<LeaderboardEntry[]>(`${this.base}/leaderboard?sortBy=${sortBy}&limit=${limit}`);
  }
}
