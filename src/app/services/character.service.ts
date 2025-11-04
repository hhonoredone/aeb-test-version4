import { Injectable, inject } from '@angular/core';
import { Apollo } from 'apollo-angular';
import { Observable, catchError, map, throwError } from 'rxjs';

import {
  GET_CHARACTERS,
  GET_CHARACTER,
  SEARCH_CHARACTERS,
} from '../graphql/character.queries';
import {
  Character,
  CharactersResponse,
  CharacterResponse,
  CharactersFilter,
  SortOption,
} from '../models/character.model';

@Injectable({
  providedIn: 'root',
})
export class CharacterService {
  private apollo = inject(Apollo);

  getCharacters(page: number = 1, filter?: CharactersFilter): Observable<any> {
    return this.apollo
      .watchQuery<CharactersResponse>({
        query: GET_CHARACTERS,
        variables: {
          page,
          filter,
        },
        fetchPolicy: 'cache-and-network',
      })
      .valueChanges.pipe(
        map((result) => {
          if (result.error) {
            throw new Error(result.error.message);
          }
          return result.data;
        })
      );
  }

  getCharacter(id: string): Observable<any> {
    if (!id) {
      return throwError(() => new Error('Character ID is required'));
    }

    return this.apollo
      .query<CharacterResponse>({
        query: GET_CHARACTER,
        variables: {
          id: id,
        },
      })
      .pipe(
        map((result) => {
          if (result.error) {
            throw new Error(result.error.message);
          }
          if (!result.data?.character) {
            throw new Error('Character not found');
          }
          return result.data.character;
        }),
        catchError((error) => {
          console.error('Error fetching character:', error);
          return throwError(
            () =>
              new Error(
                error.message.includes('404')
                  ? 'Character not found'
                  : 'Failed to load character details. Please try again.'
              )
          );
        })
      );
  }

  searchCharacters(name: string, page: number = 1): Observable<any> {
    return this.apollo
      .watchQuery<CharactersResponse>({
        query: SEARCH_CHARACTERS,
        variables: {
          name,
          page,
        },
      })
      .valueChanges.pipe(
        map((result) => {
          if (result.error) {
            throw new Error(result.error.message);
          }
          return result.data;
        })
      );
  }

  sortCharacters(characters: Character[], sortOption: SortOption): Character[] {
    const sorted = [...characters];

    switch (sortOption) {
      case SortOption.NAME_ASC:
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case SortOption.NAME_DESC:
        return sorted.sort((a, b) => b.name.localeCompare(a.name));
      case SortOption.CREATED_ASC:
        return sorted.sort(
          (a, b) =>
            new Date(a.created).getTime() - new Date(b.created).getTime()
        );
      case SortOption.CREATED_DESC:
        return sorted.sort(
          (a, b) =>
            new Date(b.created).getTime() - new Date(a.created).getTime()
        );
      default:
        return sorted;
    }
  }
}
