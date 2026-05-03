import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface CharacterStats {
  hp: number;
  mp: number;
  atk: number;
  def: number;
  speed: number;
  crit: number;
}

export interface Character {
  id: string;
  name: string;
  element: string;
  elementLabel: string;
  weapon: string;
  description: string;
  classLabel: string;
  stats: CharacterStats;
  avatarColor: string;
}

export interface PlayerProfile {
  id: number;
  username: string;
  gold: number;
  totalGoldEarned: number;
  levelsCompleted: number;
  selectedCharacterId: string | null;
  selectedCharacter: Character | null;
  characterSelected: boolean;
}

export interface GoldReward {
  goldEarned: number;
  totalGold: number;
  reason: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class CharacterService {
  private apiUrl = 'http://localhost:8080/api/characters';

  constructor(private http: HttpClient) {}

  getAllCharacters(): Observable<Character[]> {
    return this.http.get<Character[]>(this.apiUrl);
  }

  getCharacter(id: string): Observable<Character> {
    return this.http.get<Character>(`${this.apiUrl}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class PlayerService {
  private apiUrl = 'http://localhost:8080/api/player';

  constructor(private http: HttpClient) {}

  getProfile(): Observable<PlayerProfile> {
    return this.http.get<PlayerProfile>(`${this.apiUrl}/profile?username=player1`);
  }

  selectCharacter(characterId: string): Observable<PlayerProfile> {
    return this.http.post<PlayerProfile>(
      `${this.apiUrl}/select-character?username=player1`,
      { characterId }
    );
  }

  addGold(amount: number, reason: string): Observable<GoldReward> {
    return this.http.post<GoldReward>(
      `${this.apiUrl}/add-gold?username=player1`,
      { amount, reason }
    );
  }
}
