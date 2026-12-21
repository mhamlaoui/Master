package fr.unilim.cinegraph.api;

/** Exercice 3 : une enumeration Java devient automatiquement un "enum" GraphQL. */
public enum ImageSize {
    W185("w185"),
    W500("w500"),
    ORIGINAL("original");

    private final String chemin;

    ImageSize(String chemin) {
        this.chemin = chemin;
    }

    /** https://image.tmdb.org/t/p/{taille}{chemin} */
    public String url(String cheminImage) {
        return cheminImage == null ? null : "https://image.tmdb.org/t/p/" + chemin + cheminImage;
    }
}
