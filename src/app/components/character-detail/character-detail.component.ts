import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CharacterService } from '../../services/character.service';
import {
  Character,
  CharacterGender,
  CharacterStatus,
} from '../../models/character.model';

@Component({
  selector: 'app-character-detail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './character-detail.component.html',
  styleUrls: ['./character-detail.component.scss'],
})
export class CharacterDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private characterService = inject(CharacterService);

  character = signal<Character | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadCharacter();
  }

  loadCharacter(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.error.set('Character ID not provided');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.characterService.getCharacter(id).subscribe({
      next: (character) => {
        this.character.set(character);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  getGenderIcon(gender: string): string {
    switch (gender) {
      case CharacterGender.MALE:
        return '♂';
      case CharacterGender.FEMALE:
        return '♀';
      case CharacterGender.GENDERLESS:
        return '⚤';
      default:
        return '?';
    }
  }

  getStatusClass(status: string): string {
    switch (status) {
      case CharacterStatus.ALIVE:
        return 'status-alive';
      case CharacterStatus.DEAD:
        return 'status-dead';
      default:
        return 'status-unknown';
    }
  }
}
