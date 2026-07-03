# backend/app/services/kannada_processor.py
import re
from typing import Tuple, Optional
from googletrans import Translator
import logging

# Try to import Indic NLP
try:
    from indicnlp.tokenize import indic_tokenize
    from indicnlp.normalize.indic_normalize import IndicNormalizerFactory
    INDIC_NLP_AVAILABLE = True
except ImportError:
    INDIC_NLP_AVAILABLE = False
    logging.warning("Indic NLP not available. Using basic processing.")

logger = logging.getLogger(__name__)

class KannadaProcessor:
    def __init__(self):
        self.translator = Translator()
        
        if INDIC_NLP_AVAILABLE:
            normalizer_factory = IndicNormalizerFactory()
            self.normalizer = normalizer_factory.get_normalizer("kn")
        
        # Common Kannada resume terms and their English equivalents
        self.kannada_terms = {
            'ಹೆಸರು': 'name',
            'ವಿಳಾಸ': 'address',
            'ದೂರವಾಣಿ': 'phone',
            'ಇಮೇಲ್': 'email',
            'ಶಿಕ್ಷಣ': 'education',
            'ಅನುಭವ': 'experience',
            'ಕೌಶಲ್ಯಗಳು': 'skills',
            'ಯೋಜನೆಗಳು': 'projects',
            'ಪ್ರಮಾಣಪತ್ರಗಳು': 'certifications',
            'ಭಾಷೆಗಳು': 'languages',
            'ಹವ್ಯಾಸಗಳು': 'hobbies',
            'ಉದ್ಯೋಗ': 'job',
            'ಕಂಪನಿ': 'company',
            'ವಿಶ್ವವಿ��್ಯಾಲಯ': 'university',
            'ಕಾಲೇಜು': 'college',
            'ಪದವಿ': 'degree',
            'ವರ್ಷ': 'year',
            'ಅಂಕಗಳು': 'marks',
            'ಶೇಕಡಾ': 'percentage'
        }
    
    async def process(self, text: str) -> Tuple[str, str]:
        """
        Process Kannada text and return normalized and translated versions.
        
        Returns:
            Tuple of (processed_kannada_text, english_translation)
        """
        try:
            # Normalize Kannada text
            normalized_text = self._normalize(text)
            
            # Translate to English
            translated_text = await self._translate_to_english(normalized_text)
            
            return normalized_text, translated_text
            
        except Exception as e:
            logger.error(f"Error processing Kannada text: {e}")
            # Return original text if processing fails
            return text, text
    
    def _normalize(self, text: str) -> str:
        """Normalize Kannada text"""
        if INDIC_NLP_AVAILABLE:
            try:
                return self.normalizer.normalize(text)
            except:
                pass
        
        # Basic normalization
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text)
        # Normalize Kannada numerals to Arabic
        kannada_numerals = '೦೧೨೩೪೫೬೭೮೯'
        arabic_numerals = '0123456789'
        for kn, ar in zip(kannada_numerals, arabic_numerals):
            text = text.replace(kn, ar)
        
        return text.strip()
    
    async def _translate_to_english(self, text: str) -> str:
        """Translate Kannada text to English"""
        try:
            # Split into chunks (Google Translate has character limits)
            max_chunk_size = 4500
            chunks = self._split_text(text, max_chunk_size)
            
            translated_chunks = []
            for chunk in chunks:
                if chunk.strip():
                    result = self.translator.translate(chunk, src='kn', dest='en')
                    translated_chunks.append(result.text)
            
            return ' '.join(translated_chunks)
            
        except Exception as e:
            logger.error(f"Translation error: {e}")
            # Try term-by-term translation as fallback
            return self._fallback_translate(text)
    
    def _split_text(self, text: str, max_size: int) -> list:
        """Split text into chunks for translation"""
        chunks = []
        current_chunk = ""
        
        sentences = text.replace('\n', ' \n ').split('. ')
        
        for sentence in sentences:
            if len(current_chunk) + len(sentence) < max_size:
                current_chunk += sentence + ". "
            else:
                if current_chunk:
                    chunks.append(current_chunk.strip())
                current_chunk = sentence + ". "
        
        if current_chunk:
            chunks.append(current_chunk.strip())
        
        return chunks
    
    def _fallback_translate(self, text: str) -> str:
        """Fallback translation using known terms"""
        translated = text
        for kannada, english in self.kannada_terms.items():
            translated = translated.replace(kannada, english)
        return translated
    
    def extract_kannada_entities(self, text: str) -> dict:
        """Extract entities from Kannada text"""
        entities = {
            'names': [],
            'places': [],
            'organizations': [],
            'dates': [],
            'numbers': []
        }
        
        # Extract numbers (both Kannada and Arabic)
        numbers = re.findall(r'[೦-೯0-9]+', text)
        entities['numbers'] = numbers
        
        # Extract potential dates
        date_patterns = [
            r'\d{1,2}[/-]\d{1,2}[/-]\d{2,4}',
            r'\d{4}',
            r'[೦-೯]{4}'
        ]
        for pattern in date_patterns:
            entities['dates'].extend(re.findall(pattern, text))
        
        return entities
    
    def is_kannada_text(self, text: str) -> bool:
        """Check if text contains significant Kannada content"""
        kannada_chars = len(re.findall(r'[\u0C80-\u0CFF]', text))
        total_chars = len(re.findall(r'\S', text))
        
        if total_chars == 0:
            return False
        
        return (kannada_chars / total_chars) > 0.3


class KannadaResumeEnhancer:
    """Enhance Kannada resume processing with domain-specific knowledge"""
    
    def __init__(self):
        self.education_terms = {
            'ಪಿಯುಸಿ': 'PUC',
            'ಎಸ್‌ಎಸ್��ಎಲ್‌ಸಿ': 'SSLC',
            'ಬಿ.ಇ': 'B.E',
            'ಬಿ.ಟೆಕ್': 'B.Tech',
            'ಎಂ.ಟೆಕ್': 'M.Tech',
            'ಎಂಬಿಎ': 'MBA',
            'ಪದವಿ': 'Degree',
            'ಸ್ನಾತಕೋತ್ತರ': 'Post Graduate'
        }
        
        self.skill_terms = {
            'ಕಂಪ್ಯೂಟರ್': 'Computer',
            'ಪ್ರೋಗ್ರಾಮಿಂಗ್': 'Programming',
            'ವೆಬ್ ಅಭಿವೃದ್ಧಿ': 'Web Development',
            'ಡೇಟಾಬೇಸ��': 'Database',
            'ನೆಟ್‌ವರ್ಕಿಂಗ್': 'Networking'
        }
    
    def enhance_translation(self, kannada_text: str, english_translation: str) -> str:
        """Enhance machine translation with domain-specific terms"""
        enhanced = english_translation
        
        # Replace educational terms
        for kn, en in self.education_terms.items():
            if kn in kannada_text and en.lower() not in enhanced.lower():
                enhanced = enhanced.replace(kn, en)
        
        # Replace skill terms
        for kn, en in self.skill_terms.items():
            if kn in kannada_text and en.lower() not in enhanced.lower():
                enhanced = enhanced.replace(kn, en)
        
        return enhanced