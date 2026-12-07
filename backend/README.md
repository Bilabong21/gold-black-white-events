# BRCSA Backend — Spring Boot + GraphQL

## Stack
- Java 17 + Spring Boot 3.3
- Spring for GraphQL (GraphiQL available at http://localhost:8080/graphiql)
- Spring Data JPA + PostgreSQL
- Spring Security + JWT
- Flyway for database migrations

## Running locally

### Prerequisites
- Java 17+
- PostgreSQL running on localhost:5432 with database `brcsa`

### Start
```bash
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/brcsa
export SPRING_DATASOURCE_USERNAME=postgres
export SPRING_DATASOURCE_PASSWORD=postgres
export JWT_SECRET=your-secret-min-32-chars
./mvnw spring-boot:run
```

### GraphQL Playground
Open http://localhost:8080/graphiql in your browser.

## Key GraphQL Operations

### Register
```graphql
mutation {
  register(input: {
    firstName: "John"
    lastName: "Doe"
    email: "john@example.com"
    password: "password123"
    role: "secretary"
  }) {
    token
    profile { id email role status }
  }
}
```

### Login
```graphql
mutation {
  login(email: "john@example.com", password: "password123") {
    token
    profile { id email role status }
  }
}
```

### Query events
```graphql
query {
  events(status: "approved") {
    id title eventDate location status
  }
}
```

## Authentication
Include the JWT token in the Authorization header:
```
Authorization: Bearer <token>
```
