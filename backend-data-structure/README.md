# Backend + Data Structure Module

## Purpose

Provides a centralized menu database and mock backend API for the Restaurant MVP System.

## Files

### menu.json
Stores all menu items in a structured format.

### server.js
Provides API endpoints for accessing menu data.

## API Endpoints

### GET /menu
Returns all menu items.

### GET /menu/:id
Returns a single menu item by ID.

### GET /filter
Returns filtered menu items.

Examples:

/filter?tag=vegetarian

/filter?dietary=gluten-free

## Integration Support

### Chatbot Module
Uses:
- name
- ingredients

### Filter Module
Uses:
- tags
- dietary

### Recommendation Module
Uses:
- tags

### Multilingual Module
Can extend menu items with translated names.

## Future Scope

Can be expanded with:
- category
- description
- ratings
- translations
- availability