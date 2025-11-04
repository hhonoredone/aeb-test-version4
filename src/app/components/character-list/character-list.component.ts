import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CharacterService } from '../../services/character.service';
import {
  Character,
  CharactersFilter,
  SortOption,
  CharacterGender,
  CharacterStatus,
} from '../../models/character.model';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-character-list',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './character-list.component.html',
  styleUrls: ['./character-list.component.scss'],
})
export class CharacterListComponent implements OnInit {
  private characterService = inject(CharacterService);
  private router = inject(Router);

  characters = signal<Character[]>([]);
  currentPage = signal(1);
  totalPages = signal(0);
  loading = signal(false);
  error = signal<string | null>(null);

  searchTerm = signal('');
  genderFilter = signal<CharacterGender | ''>('');
  statusFilter = signal<CharacterStatus | ''>('');
  sortOption = signal<SortOption>(SortOption.NAME_ASC);

  filteredCharacters = computed(() => {
    let filtered = this.characters();

    if (this.genderFilter()) {
      filtered = filtered.filter((char) => char.gender === this.genderFilter());
    }

    if (this.statusFilter()) {
      filtered = filtered.filter((char) => char.status === this.statusFilter());
    }

    return this.characterService.sortCharacters(filtered, this.sortOption());
  });

  readonly genderOptions = ['', ...Object.values(CharacterGender)];
  readonly statusOptions = ['', ...Object.values(CharacterStatus)];
  readonly sortOptions = Object.values(SortOption);

  ngOnInit(): void {
    this.loadCharacters();
  }

  loadCharacters(): void {
    this.loading.set(true);
    this.error.set(null);

    const filter: CharactersFilter = {};

    if (this.searchTerm()) {
      filter.name = this.searchTerm();
    }
    if (this.genderFilter()) {
      filter.gender = this.genderFilter() as CharacterGender;
    }
    if (this.statusFilter()) {
      filter.status = this.statusFilter() as CharacterStatus;
    }

    this.characterService.getCharacters(this.currentPage(), filter).subscribe({
      next: (response) => {
        this.characters.set(response.characters.results);
        this.totalPages.set(response.characters.info.pages);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load characters');
        this.loading.set(false);
        console.error('Error loading characters:', err);
      },
    });
  }

  onSearch(): void {
    this.currentPage.set(1);
    this.loadCharacters();
  }

  onFilterChange(): void {
    this.currentPage.set(1);
    this.loadCharacters();
  }

  onSortChange(): void {}

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.loadCharacters();
    window.scrollTo(0, 0);
  }

  onCharacterClick(character: Character): void {
    this.router.navigate(['/character', character.id]);
  }

  getGenderIconName(gender: string): string {
    switch (gender) {
      case 'Male':
        return 'mars';
      case 'Female':
        return 'venus';
      default:
        return 'circle-question-mark';
    }
  }
}
