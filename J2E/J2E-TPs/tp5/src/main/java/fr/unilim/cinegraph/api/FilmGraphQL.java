package fr.unilim.cinegraph.api;

import fr.unilim.cinegraph.tmdb.CastMember;
import fr.unilim.cinegraph.tmdb.Film;
import fr.unilim.cinegraph.tmdb.Person;
import fr.unilim.cinegraph.tmdb.TmdbGateway;
import jakarta.inject.Inject;
import jakarta.validation.constraints.Min;
import org.eclipse.microprofile.context.ManagedExecutor;
import org.eclipse.microprofile.graphql.*;

import java.util.List;
import java.util.concurrent.CompletableFuture;

/**
 * Point d'entree GraphQL pour les films.
 *  - Exercice 2 : les requetes (@Query) nowPlaying, film, attribution
 *  - Exercice 3 : les champs calcules du type Film (@Source Film)
 *  - Exercice 8 : runtime resolu pour TOUTE la liste de films en parallele
 */
@GraphQLApi
public class FilmGraphQL {

    @Inject
    TmdbGateway tmdb;

    @Inject
    ManagedExecutor executor; // Exercice 8


    @Query("nowPlaying")
    @Description("Films à l'affiche cette semaine")
    public List<Film> nowPlaying(@DefaultValue("fr-FR") String language,
                                 @DefaultValue("FR") String region,
                                 @DefaultValue("20") @Min(1) int first) {
        return tmdb.nowPlaying(language, region).stream().limit(first).toList();
    }

    @Query("film")
    @Description("Un film par son identifiant TMDB (null s'il n'existe pas)")
    public Film film(@NonNull @Id String id, @DefaultValue("fr-FR") String language) {
        return tmdb.film(id, language).orElse(null);
    }

    @Query("attribution")
    @Description("Mention exigée par les conditions d'utilisation de TMDB")
    public @NonNull String attribution() {
        return "This product uses the TMDB API but is not endorsed or certified by TMDB.";
    }

    // =================== Exercice 3 : champs du type Film ===================

    @Description("Distribution du film (les 'first' premiers rôles)")
    public @NonNull List<@NonNull CastMember> cast(@Source Film film, @DefaultValue("10") Integer first) {
        return tmdb.cast(film.id()).stream().limit(first).toList();
    }

    @Description("Réalisateur(s) du film")
    public @NonNull List<@NonNull Person> directors(@Source Film film) {
        return tmdb.directors(film.id());
    }

    @Description("Genres du film (via /movie/{id})")
    public @NonNull List<@NonNull String> genres(@Source Film film) {
        return tmdb.details(film.id(), "fr-FR").genres();
    }

    @Description("URL de l'affiche")
    public String posterUrl(@Source Film film, @DefaultValue("W500") ImageSize size) {
        return size.url(film.posterPath());
    }

    // =================== Exercice 8 : resolveur "batch" ===================
    // Version exercice 3 (un appel par film, les uns apres les autres) :
    //
    //   public Integer runtime(@Source Film film) {
    //       return tmdb.details(film.id(), "fr-FR").runtime();
    //   }
    //
    // Version exercice 8 : @Source devient une LISTE -> la methode est appelee UNE fois
    // pour tous les films, et on lance les appels TMDB en parallele.

    @Description("Durée en minutes (via /movie/{id}), résolue en lot et en parallèle")
    public List<Integer> runtime(@Source List<Film> films) {
        List<CompletableFuture<Integer>> futures = films.stream()
                .map(f -> executor.supplyAsync(() -> tmdb.details(f.id(), "fr-FR").runtime()))
                .toList();
        return futures.stream().map(CompletableFuture::join).toList(); // meme ordre que "films"
    }
}
