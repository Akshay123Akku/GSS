# GSS Resource Management Dashboard

A full-stack application with React frontend and .NET 8 Web API backend for managing GSS programs, initiatives, and resource allocation.

## Architecture

### Frontend (React)
- **Location**: `/src`
- **Port**: http://localhost:3000
- **Technology**: React 18, Material UI, Chart.js, Axios

### Backend (.NET 8 Web API)
- **Location**: `https://dev.azure.com/ircost/Allegion/_git/GSSInitiatives`
- **Port**: 
Local - http://localhost:5035 
App Service Hosted - https://gss-initiative-api-bsgscaf2a0c9cbcq.eastus-01.azurewebsites.net
- **Technology**: .NET 8, ASP.NET Core Web API, Swagger

## Features

### 🎯 Dashboard
Demand vs. Allocations over time with program and initiative filters (Bar Chart)
Demand vs. Allocations by Competency over time with filters for competency, year, and month (Bar Chart)
Engineer Allocations to Initiatives with filtering by program and initiative
Headcount of Engineer Allocations with dynamic filtering
Engineers summary with filters by location, pillar, and competency
Historical Demand Over Time with filtering by program or initiative (Line Chart)
Expandable Programs & Initiatives table with status chips and date formatting
Role-based access control for add/edit/delete actions across entities

### 🔧 Full CRUD Operations
- **Programs**: Create, Read, Update, Delete
- **Initiatives**: Manage initiatives linked to programs
- **Engineers**: Track engineers with competencies and skill levels
- **Competencies**: Manage technical competencies
- **Demand**: Resource demand forecasting
- **Allocations**: Engineer-to-initiative assignments
- **Roles**: Engineer role management

### 📊 Data Relationships
- Programs → Initiatives (1:many)
- Engineers → Competencies (many:1)
- Initiatives → Demand (1:many)
- Engineers → Allocations → Initiatives (many:many)

## API Endpoints

### Programs
- `GET /api/programs` - Get all programs
- `GET /api/programs/{id}` - Get program by ID
- `POST /api/programs` - Create new program
- `PUT /api/programs/{id}` - Update program
- `DELETE /api/programs/{id}` - Delete program

### Similar endpoints exist for:
- `/api/initiatives`
- `/api/engineers`
- `/api/competencies`
- `/api/demands`
- `/api/allocations`
- `/api/roles`

## Running the Application

### Prerequisites
- Node.js 18+
- .NET 8 SDK

### Start Backend (.NET API)
```bash
cd GSSApi/GSSApi
dotnet run
```
API will be available at: http://localhost:5035

### Start Frontend (React)
```bash
npm install
npm start
```
Frontend will be available at: http://localhost:3000

### API Documentation
Local - Visit http://localhost:5035/swagger for interactive API documentation.


## Sample Data

The API includes comprehensive sample data:
- 4 Programs (Digital Transformation, AI & ML Platform, Security Enhancement, Mobile Innovation)
- 6 Initiatives across different programs
- 8 Engineers from US and India with various skill levels
- 8 Competencies (.NET, DevOps, Data Science, Python, Cloud, Security, etc.)
- Demand forecasting data
- Resource allocation data

## Technology Stack

### Frontend
- **React 18**: UI framework
- **Material UI**: Component library
- **Chart.js**: Data visualization
- **Axios**: HTTP client
- **React Chartjs-2**: Chart.js React wrapper

### Backend
- **.NET 8**: Runtime and framework
- **ASP.NET Core**: Web API framework
- **Swagger**: API documentation
- **CORS**: Cross-origin resource sharing enabled

## Key Features

1. **Real-time Data**: Frontend fetches data from .NET API
2. **CRUD Operations**: Full create, read, update, delete functionality
3. **Responsive Design**: Works on desktop and mobile
4. **Error Handling**: Graceful error handling and loading states
5. **API Integration**: Clean separation between frontend and backend
6. **Data Visualization**: Interactive charts and tables
7. **Relationship Management**: Intelligent handling of entity relationships
