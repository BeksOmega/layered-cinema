import JSON5 from 'json5';
import { type Film, FilmSchema } from '@/lib/schema';
import rawTestFilm from '../../data/test-film.json5?raw';

export const TEST_FILM: Film = FilmSchema.parse(JSON5.parse(rawTestFilm));

export const TEST_FILM_DURATION = 5580;
