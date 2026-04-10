from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from app.core.responses import error_response

async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content=error_response(message=exc.detail).model_dump()
    )

async def generic_exception_handler(request: Request, exc: Exception):
    # Log the exception here
    return JSONResponse(
        status_code=500,
        content=error_response(message="An internal server error occurred").model_dump()
    )
