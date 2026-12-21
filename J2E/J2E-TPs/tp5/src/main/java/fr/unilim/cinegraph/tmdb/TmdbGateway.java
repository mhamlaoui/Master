package fr.unilim.cinegraph.tmdb;

import io.quarkus.cache.CacheResult;
import io.quarkus.logging.Log;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.acme.tmdb.TmdbClient;
import uk.co.conoregan.themoviedbapi.TmdbApi;
import uk.co.conoregan.themoviedbapi.model.core.Genre;
import uk.co.conoregan.themoviedbapi.model.core.Movie;
import uk.co.conoregan.themoviedbapi.model.movies.Cast;
import uk.co.conoregan.themoviedbapi.model.movies.Crew;
import uk.co.conoregan.themoviedbapi.model.movies.MovieDb;
import uk.co.conoregan.themoviedbapi.model.people.PersonDb;
import uk.co.conoregan.themoviedbapi.tools.TmdbException;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/**
 * TP5 - Exercice 2 (3.1) : la passerelle TMDB.
 *
 * C'est la SEULE classe qui manipule les objets de la bibliotheque themoviedbapi.
 * Elle renvoie nos propres types (Film, Person, CastMember, ...), ce sont eux
 * qui apparaissent dans le schema GraphQL.
 *
 * On reutilise la classe d'acces a TMDB du TP3 (TmdbClient) pour obtenir le TmdbApi.
 *
 * Chaque methode journalise "[TMDB] GET ..." (exercice 5 : compter les appels)
 * et est mise en cache avec @CacheResult (exercice 5, question 2).
 */
@ApplicationScoped
public class TmdbGateway {

    private static final String LANGUE_PAR_DEFAUT = "fr-FR";

    @Inject
    TmdbClient tp3Client; // classe du TP3

    private TmdbApi api() {
        return tp3Client.api();
    }

    @CacheResult(cacheName = "tmdb-now-playing")
    public List<Film> nowPlaying(String language, String region) {
        Log.infof("[TMDB] GET /movie/now_playing?language=%s&region=%s", language, region);
        try {
            return api().getMovieLists().getNowPlaying(language, 1, region).getResults().stream()
                    .map(TmdbGateway::versFilm)
                    .toList();
        } catch (TmdbException e) {
            throw new TmdbIndisponibleException("/movie/now_playing", e);
        }
    }

    /** Optional.empty() si le film n'existe pas (ou id invalide). */
    @CacheResult(cacheName = "tmdb-film")
    public Optional<Film> film(String id, String language) {
        Log.infof("[TMDB] GET /movie/%s?language=%s", id, language);
        try {
            return Optional.of(versFilm(api().getMovies().getDetails(Integer.parseInt(id), language)));
        } catch (TmdbException | NumberFormatException e) {
            Log.debugf("Film %s introuvable : %s", id, e.getMessage());
            return Optional.empty();
        }
    }

    @CacheResult(cacheName = "tmdb-details")
    public FilmDetails details(String filmId, String language) {
        Log.infof("[TMDB] GET /movie/%s?language=%s", filmId, language);
        try {
            MovieDb m = api().getMovies().getDetails(Integer.parseInt(filmId), language);
            List<String> genres = m.getGenres() == null ? List.of()
                    : m.getGenres().stream().map(Genre::getName).toList();
            return new FilmDetails(m.getRuntime(), genres, m.getTagline());
        } catch (TmdbException e) {
            throw new TmdbIndisponibleException("/movie/" + filmId, e);
        }
    }

    @CacheResult(cacheName = "tmdb-cast")
    public List<CastMember> cast(String filmId) {
        Log.infof("[TMDB] GET /movie/%s/credits", filmId);
        try {
            return api().getMovies().getCredits(Integer.parseInt(filmId), LANGUE_PAR_DEFAUT).getCast().stream()
                    .sorted(Comparator.comparing(Cast::getOrder, Comparator.nullsLast(Comparator.naturalOrder())))
                    .map(c -> new CastMember(c.getCharacter(), c.getOrder() == null ? 0 : c.getOrder(),
                            new Person(String.valueOf(c.getId()), c.getName(), c.getProfilePath())))
                    .toList();
        } catch (TmdbException e) {
            throw new TmdbIndisponibleException("/movie/" + filmId + "/credits", e);
        }
    }

    @CacheResult(cacheName = "tmdb-directors")
    public List<Person> directors(String filmId) {
        Log.infof("[TMDB] GET /movie/%s/credits", filmId);
        try {
            return api().getMovies().getCredits(Integer.parseInt(filmId), LANGUE_PAR_DEFAUT).getCrew().stream()
                    .filter(c -> "Director".equals(c.getJob()))
                    .map(c -> new Person(String.valueOf(c.getId()), c.getName(), c.getProfilePath()))
                    .distinct()
                    .toList();
        } catch (TmdbException e) {
            throw new TmdbIndisponibleException("/movie/" + filmId + "/credits", e);
        }
    }

    @CacheResult(cacheName = "tmdb-person")
    public PersonDetails personDetails(String personId) {
        Log.infof("[TMDB] GET /person/%s", personId);
        try {
            PersonDb p = api().getPeople().getDetails(Integer.parseInt(personId), LANGUE_PAR_DEFAUT);
            return new PersonDetails(date(p.getBirthday()), p.getPlaceOfBirth(), p.getBiography());
        } catch (TmdbException e) {
            throw new TmdbIndisponibleException("/person/" + personId, e);
        }
    }

    // ---------- conversions themoviedbapi -> nos types ----------

    private static Film versFilm(Movie m) {
        return new Film(String.valueOf(m.getId()), m.getTitle(), m.getOriginalTitle(), m.getOverview(),
                date(m.getReleaseDate()), m.getVoteAverage(), m.getPosterPath());
    }

    private static Film versFilm(MovieDb m) {
        return new Film(String.valueOf(m.getId()), m.getTitle(), m.getOriginalTitle(), m.getOverview(),
                date(m.getReleaseDate()), m.getVoteAverage(), m.getPosterPath());
    }

    /** TMDB renvoie les dates en texte "2024-05-17" (ou vide) : on les convertit en LocalDate. */
    private static LocalDate date(String texte) {
        return (texte == null || texte.isBlank()) ? null : LocalDate.parse(texte);
    }
}
