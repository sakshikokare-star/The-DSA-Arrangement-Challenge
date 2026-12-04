
#include <stdio.h>

#define MAX 30

int seats[MAX];
int stack[MAX];
int queue[MAX];

int top = -1;
int front = 0, rear = -1;
int n;

void displaySeats()
{
    int i;
    printf("\nClassroom Seating:\n");

    for (i = 0; i < n; i++)
    {
        printf("%d ", seats[i]);
    }
    printf("\n");
}

void push()
{
    int roll;

    if (top == MAX - 1)
    {
        printf("Stack is full!\n");
        return;
    }

    printf("Enter roll number to PUSH: ");
    scanf("%d", &roll);

    stack[++top] = roll;
    printf("Student pushed into stack.\n");
}

void pop()
{
    int i;

    if (top == -1)
    {
        printf("Stack is empty!\n");
        return;
    }

    for (i = 0; i < n; i++)
    {
        if (seats[i] == 0)
        {
            seats[i] = stack[top--];
            printf("Student returned to seat.\n");
            return;
        }
    }

    printf("No empty seat available!\n");
}

void enqueue()
{
    int roll;

    if (rear == MAX - 1)
    {
        printf("Queue is full!\n");
        return;
    }

    printf("Enter roll number to ENQUEUE: ");
    scanf("%d", &roll);

    queue[++rear] = roll;
    printf("Student added to queue.\n");
}

void dequeue()
{
    if (front > rear)
    {
        printf("Queue is empty!\n");
        return;
    }

    printf("Student %d is seated.\n", queue[front++]);
}

void linearSearch()
{
    int key, i;

    printf("Enter roll number to search: ");
    scanf("%d", &key);

    for (i = 0; i < n; i++)
    {
        if (seats[i] == key)
        {
            printf("Student found at seat %d.\n", i + 1);
            return;
        }
    }

    printf("Student not found.\n");
}

void bubbleSort()
{
    int i, j, temp;

    for (i = 0; i < n - 1; i++)
    {
        for (j = 0; j < n - i - 1; j++)
        {
            if (seats[j] > seats[j + 1])
            {
                temp = seats[j];
                seats[j] = seats[j + 1];
                seats[j + 1] = temp;
            }
        }
    }

    printf("Students arranged in ascending order.\n");
}

int main()
{
    int choice, i;

    printf("CLASSROOM CHAOS - DSA CHALLENGE\n");
    printf("Enter number of students (5 to 30): ");
    scanf("%d", &n);

    if (n < 5 || n > 30)
    {
        printf("Invalid number of students!\n");
        return 0;
    }

    printf("Enter roll numbers:\n");

    for (i = 0; i < n; i++)
    {
        scanf("%d", &seats[i]);
    }

    do
    {
        printf("\n--- DSA MENU ---\n");
        printf("1. Display Classroom\n");
        printf("2. PUSH Student\n");
        printf("3. POP Student\n");
        printf("4. ENQUEUE Student\n");
        printf("5. DEQUEUE Student\n");
        printf("6. Linear Search\n");
        printf("7. Bubble Sort\n");
        printf("8. Exit\n");

        printf("Enter your choice: ");
        scanf("%d", &choice);

        switch (choice)
        {
            case 1:
                displaySeats();
                break;

            case 2:
                push();
                break;

            case 3:
                pop();
                break;

            case 4:
                enqueue();
                break;

            case 5:
                dequeue();
                break;

            case 6:
                linearSearch();
                break;

            case 7:
                bubbleSort();
                break;

            case 8:
                printf("Thank you for playing!\n");
                break;

            default:
                printf("Invalid choice!\n");
        }

    } while (choice != 8);

    return 0;
}
