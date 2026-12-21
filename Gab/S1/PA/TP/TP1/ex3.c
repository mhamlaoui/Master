#include <stdio.h>
#include <omp.h>

int i;
#pragma omp threadprivate(i)

int main()
{
    i -=1;
    #pragma omp parallel
    {
        #pragma omp single copyprivate(i)
        {
         i = 2;
        }
        
        printf("Ma valeur parallele est %d\n", i);
    }
    printf("La valeur séquentielle est %d\n", i);
}