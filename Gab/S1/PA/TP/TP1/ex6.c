#include <omp.h>
#include <stdio.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>


int carre(int* tab, int taille){
    int total=0;

    #pragma omp parallel for reduction(+:total)
    for(int i=0; i<taille; i++){
        int id = omp_get_thread_num();
        int nb = omp_get_num_threads();
        tab[i] = tab[i] * tab[i];
        total += tab[i];
        printf("Le thread %d sur %d threads a calculé le carré de l'élément %d : %d\n", id, nb, i, tab[i]);
    }
    return total;
}



int main(int argc, char *argv[]){

    int taille = atoi(argv[1]);
    int* tab = malloc(taille * sizeof(int));
    srand(time(NULL));

    #pragma omp parallel for
    for(int i=0; i<taille; i++){
        tab[i] = rand() % 10;
        int id = omp_get_thread_num();
        int nb = omp_get_num_threads();
        printf("Itération %d thread %d sur %d threads\n", i, id, nb);
    }
        for (int i=0; i<taille; i++){
        printf("%d ", tab[i]);
    }
    #pragma omp barrier
    printf("Somme des carrés : %d\n", carre(tab, taille));

   free(tab);
   
   return 0;
    
    

}