import zipfile
import os

def validate_submission_zip(file_path: str, max_size_mb: int = 50):
    """
    Validates a submission ZIP file for integrity, size, and potential security issues.
    """
    # Check physical size
    if not os.path.exists(file_path):
        return False, "File not found."
        
    size_mb = os.path.getsize(file_path) / (1024 * 1024)
    if size_mb > max_size_mb:
        return False, f"ZIP file too large ({size_mb:.1f}MB). Max allowed is {max_size_mb}MB."
    
    try:
        with zipfile.ZipFile(file_path, 'r') as zip_ref:
            # Check for ZIP bombs (uncompressed size > 500MB as a safety threshold for a 50MB zip)
            total_uncompressed_size = sum(file.file_size for file in zip_ref.infolist())
            if total_uncompressed_size > 500 * 1024 * 1024: 
                return False, "ZIP file suspiciously large when uncompressed."
            
            # Verify ZIP integrity
            corrupt_file = zip_ref.testzip()
            if corrupt_file:
                return False, f"ZIP file Corrupted at: {corrupt_file}"
                
            return True, None
    except zipfile.BadZipFile:
        return False, "Invalid ZIP file."
    except Exception as e:
        return False, f"Validation error: {str(e)}"
