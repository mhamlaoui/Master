#include <stdio.h>
#include <omp.h>

int main() {
    int i= -1;
    #pragma omp parallel private(i)
    {
        printf("La valeur parallele est %d\n", i);
    }
    printf("La valeur séquentielle est %d\n", i);
}