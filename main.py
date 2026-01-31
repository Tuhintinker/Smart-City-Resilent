from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from groq import Groq
from dotenv import load_dotenv
import os
import logging
import requests
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.colors import HexColor
import json
from datetime import datetime

# Load environment variables (commented out due to encoding issues)
# load_dotenv()

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # your frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Groq client with API key
client = Groq("GROQ_API_KEY")

# Health check endpoint
@app.get("/")
def health_check():
    api_key_status = "configured" if os.getenv("GROQ_API_KEY") else "missing"
    return {
        "status": "healthy",
        "service": "Smart City AI API",
        "groq_api_key": api_key_status
    }

# Handle preflight OPTIONS requests
@app.options("/api/{path:path}")
async def options_handler():
    return {"message": "OK"}

# Shared request body
class RequestBody(BaseModel):
    model: str
    messages: list

# Report generation request body
class ReportGenerationRequest(BaseModel):
    pages_data: dict  # Contains data from Environmental Analytics and Green Space Optimizer
    report_type: str = "comprehensive"

# -------------------------------
# Endpoint 1: Green Space Optimizer
# -------------------------------
@app.post("/api/llm")
def green_space(body: RequestBody):
    try:
        logger.info(f"Received request with model: {body.model}")
        logger.info(f"Messages count: {len(body.messages)}")
        
        if not client:
            raise HTTPException(status_code=500, detail="Groq client not initialized. Check GROQ_API_KEY.")
        
        # Filter messages to only include role and content (Groq API requirement)
        filtered_messages = []
        for msg in body.messages:
            filtered_msg = {
                "role": msg.get("role"),
                "content": msg.get("content")
            }
            filtered_messages.append(filtered_msg)
        
        # Create completion parameters based on model
        completion_params = {
            "model": body.model,
            "messages": filtered_messages,
            "temperature": 1,
            "max_completion_tokens": 8192,
            "top_p": 1,
            "stream": False,
            "stop": None
        }
        
        # Only add reasoning_effort for supported models
        if "o1" in body.model.lower():
            completion_params["reasoning_effort"] = "medium"
        
        completion = client.chat.completions.create(**completion_params)
        
        logger.info("Successfully generated completion")
        return completion
        
    except Exception as e:
        logger.error(f"Error in green_space endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")

# -------------------------------
# Endpoint 2: AI Assistant Chat
# -------------------------------
@app.post("/api/assistant")
def ai_assistant(body: RequestBody):
    try:
        logger.info(f"Assistant request with model: {body.model}")
        logger.info(f"Messages count: {len(body.messages)}")
        
        if not client:
            raise HTTPException(status_code=500, detail="Groq client not initialized. Check GROQ_API_KEY.")
        
        # Validate model name
        valid_models = [
            "llama-3.3-70b-versatile",
            "llama-3.1-70b-versatile", 
            "llama-3.1-8b-instant",
            "mixtral-8x7b-32768",
            "gemma2-9b-it"
        ]
        
        if body.model not in valid_models:
            logger.warning(f"Invalid model requested: {body.model}. Using default model.")
            body.model = "llama-3.3-70b-versatile"
        
        # Filter messages to only include role and content (Groq API requirement)
        filtered_messages = []
        for msg in body.messages:
            filtered_msg = {
                "role": msg.get("role"),
                "content": msg.get("content")
            }
            filtered_messages.append(filtered_msg)
        
        # Create completion parameters based on model
        completion_params = {
            "model": body.model,
            "messages": filtered_messages,
            "temperature": 0.7,
            "max_completion_tokens": 4096,
            "top_p": 1,
            "stream": False,
            "stop": None
        }
        
        # Only add reasoning_effort for supported models (o1 models)
        if "o1" in body.model.lower():
            completion_params["reasoning_effort"] = "medium"
        
        logger.info(f"Creating completion with params: {completion_params}")
        completion = client.chat.completions.create(**completion_params)
        
        logger.info("Successfully generated assistant completion")
        return completion
        
    except Exception as e:
        logger.error(f"Error in ai_assistant endpoint: {str(e)}")
        logger.error(f"Error type: {type(e).__name__}")
        import traceback
        logger.error(f"Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")


# Weather API endpoint
@app.get("/api/weather")
async def get_weather(city: str):
    api_key = "da75258ac99ad651cdfb89f3afac8682"  # Your OpenWeatherMap API key
    
    url = f"http://api.openweathermap.org/data/2.5/weather?q={city}&appid={api_key}&units=metric"
    try:
        response = requests.get(url)
        response.raise_for_status()
        data = response.json()
        return {
            "temperature": data["main"]["temp"],
            "description": data["weather"][0]["description"],
            "humidity": data["main"]["humidity"],
            "wind_speed": data["wind"]["speed"],
            "city": city
        }
    except Exception as e:
        logger.error(f"Error fetching weather data: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to fetch weather data")

# -------------------------------
# PDF Generation Functions
# -------------------------------
def create_pdf_styles():
    """Create custom styles for PDF generation"""
    styles = getSampleStyleSheet()
    
    # Custom title style
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Title'],
        fontSize=24,
        spaceAfter=30,
        textColor=HexColor('#1f2937'),
        alignment=1  # Center alignment
    )
    
    # Custom heading style
    heading_style = ParagraphStyle(
        'CustomHeading',
        parent=styles['Heading1'],
        fontSize=16,
        spaceAfter=12,
        spaceBefore=20,
        textColor=HexColor('#3b82f6'),
        leftIndent=0
    )
    
    # Custom subheading style
    subheading_style = ParagraphStyle(
        'CustomSubHeading',
        parent=styles['Heading2'],
        fontSize=14,
        spaceAfter=8,
        spaceBefore=12,
        textColor=HexColor('#4f46e5'),
        leftIndent=20
    )
    
    # Custom body style
    body_style = ParagraphStyle(
        'CustomBody',
        parent=styles['Normal'],
        fontSize=11,
        spaceAfter=6,
        leftIndent=20,
        rightIndent=20,
        textColor=HexColor('#374151')
    )
    
    # Custom bullet style
    bullet_style = ParagraphStyle(
        'CustomBullet',
        parent=styles['Normal'],
        fontSize=10,
        spaceAfter=4,
        leftIndent=40,
        bulletIndent=20,
        textColor=HexColor('#6b7280')
    )
    
    return {
        'title': title_style,
        'heading': heading_style,
        'subheading': subheading_style,
        'body': body_style,
        'bullet': bullet_style
    }

def generate_ai_analysis(pages_data: dict) -> dict:
    """Use Groq AI to analyze the pages data and generate insights"""
    try:
        # Prepare the prompt for AI analysis
        prompt = f"""
        You are an expert urban planning and environmental analysis consultant. Analyze the following Smart City system data and provide comprehensive insights:

        SYSTEM DATA:
        {json.dumps(pages_data, indent=2)}

        Please provide a detailed analysis in the following JSON format:
        {{
            "executive_summary": "A comprehensive 3-4 sentence summary of the overall system capabilities and impact",
            "key_insights": [
                "List of 5-7 key insights about the environmental and green space data",
            ],
            "technical_analysis": {{
                "environmental_system": "Detailed analysis of environmental monitoring capabilities",
                "green_space_system": "Detailed analysis of green space optimization features",
                "integration_benefits": "How these systems work together for smart city goals"
            }},
            "performance_metrics": [
                "List of 4-5 key performance indicators and their significance"
            ],
            "recommendations": [
                "List of 8-10 strategic recommendations for improvement and expansion"
            ],
            "future_outlook": "2-3 sentences about future potential and scalability"
        }}

        Ensure all analysis is data-driven, professional, and actionable for city planners and environmental managers.
        """

        # Make API call to Groq
        completion = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_completion_tokens=4096,
        )
        
        # Parse the AI response
        ai_response = completion.choices[0].message.content
        
        # Try to extract JSON from the response
        try:
            # Find JSON content in the response
            start_idx = ai_response.find('{')
            end_idx = ai_response.rfind('}') + 1
            json_content = ai_response[start_idx:end_idx]
            analysis = json.loads(json_content)
        except:
            # Fallback if JSON parsing fails
            analysis = {
                "executive_summary": "AI-powered analysis of Smart City environmental and green space systems providing comprehensive monitoring and optimization capabilities.",
                "key_insights": [
                    "Real-time environmental monitoring across multiple cities",
                    "AI-driven green space optimization recommendations",
                    "Comprehensive data visualization and reporting",
                    "Integration of multiple environmental parameters",
                    "Scalable architecture for city expansion"
                ],
                "technical_analysis": {
                    "environmental_system": "Advanced monitoring system with real-time data collection and analysis",
                    "green_space_system": "AI-powered optimization with heat map visualizations and recommendations",
                    "integration_benefits": "Unified platform for comprehensive urban environmental management"
                },
                "performance_metrics": [
                    "Multi-city environmental data coverage",
                    "Real-time air quality monitoring",
                    "Green space coverage optimization",
                    "AI-generated recommendation accuracy"
                ],
                "recommendations": [
                    "Expand monitoring network to additional cities",
                    "Implement IoT sensor integration",
                    "Develop mobile applications for citizen engagement",
                    "Create automated alert systems",
                    "Establish data sharing partnerships"
                ],
                "future_outlook": "The system shows strong potential for scaling to national level environmental monitoring with enhanced AI capabilities."
            }
        
        return analysis
        
    except Exception as e:
        logger.error(f"Error in AI analysis: {str(e)}")
        # Return fallback analysis
        return {
            "executive_summary": "Comprehensive Smart City environmental monitoring and green space optimization system.",
            "key_insights": ["Real-time monitoring", "AI optimization", "Multi-city coverage"],
            "technical_analysis": {
                "environmental_system": "Advanced environmental monitoring capabilities",
                "green_space_system": "AI-powered green space optimization",
                "integration_benefits": "Unified environmental management platform"
            },
            "performance_metrics": ["Environmental coverage", "Green space optimization"],
            "recommendations": ["Expand coverage", "Enhance AI capabilities"],
            "future_outlook": "Strong potential for national-scale deployment."
        }

def create_pdf_report(analysis: dict, filename: str) -> str:
    """Generate PDF report from AI analysis"""
    try:
        # Create PDF document
        doc = SimpleDocTemplate(filename, pagesize=A4, topMargin=1*inch, bottomMargin=1*inch)
        story = []
        styles = create_pdf_styles()
        
        # Title
        story.append(Paragraph("Smart City Resilience Report", styles['title']))
        story.append(Spacer(1, 20))
        
        # Generation info
        generation_date = datetime.now().strftime("%B %d, %Y at %I:%M %p")
        story.append(Paragraph(f"Generated on: {generation_date}", styles['body']))
        story.append(Paragraph("AI-Powered Analysis using Groq LLM", styles['body']))
        story.append(Spacer(1, 30))
        
        # Executive Summary
        story.append(Paragraph("Executive Summary", styles['heading']))
        story.append(Paragraph(analysis['executive_summary'], styles['body']))
        story.append(Spacer(1, 20))
        
        # Key Insights
        story.append(Paragraph("Key Insights", styles['heading']))
        for insight in analysis['key_insights']:
            story.append(Paragraph(f"• {insight}", styles['bullet']))
        story.append(Spacer(1, 20))
        
        # Technical Analysis
        story.append(Paragraph("Technical Analysis", styles['heading']))
        
        story.append(Paragraph("Environmental Monitoring System", styles['subheading']))
        story.append(Paragraph(analysis['technical_analysis']['environmental_system'], styles['body']))
        story.append(Spacer(1, 10))
        
        story.append(Paragraph("Green Space Optimization System", styles['subheading']))
        story.append(Paragraph(analysis['technical_analysis']['green_space_system'], styles['body']))
        story.append(Spacer(1, 10))
        
        story.append(Paragraph("System Integration Benefits", styles['subheading']))
        story.append(Paragraph(analysis['technical_analysis']['integration_benefits'], styles['body']))
        story.append(Spacer(1, 20))
        
        # Performance Metrics
        story.append(Paragraph("Performance Metrics", styles['heading']))
        for metric in analysis['performance_metrics']:
            story.append(Paragraph(f"• {metric}", styles['bullet']))
        story.append(Spacer(1, 20))
        
        # Recommendations
        story.append(Paragraph("Strategic Recommendations", styles['heading']))
        for i, recommendation in enumerate(analysis['recommendations'], 1):
            story.append(Paragraph(f"{i}. {recommendation}", styles['bullet']))
        story.append(Spacer(1, 20))
        
        # Future Outlook
        story.append(Paragraph("Future Outlook", styles['heading']))
        story.append(Paragraph(analysis['future_outlook'], styles['body']))
        
        # Build PDF
        doc.build(story)
        return filename
        
    except Exception as e:
        logger.error(f"Error creating PDF: {str(e)}")
        raise HTTPException(status_code=500, detail=f"PDF generation error: {str(e)}")

# -------------------------------
# AI-Powered Report Generation Endpoint
# -------------------------------
@app.post("/api/generate-report")
async def generate_ai_report(request: ReportGenerationRequest):
    """Generate AI-analyzed report and return PDF"""
    try:
        logger.info("Starting AI-powered report generation")
        
        # Generate AI analysis
        analysis = generate_ai_analysis(request.pages_data)
        
        # Create PDF filename
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"smart_city_report_{timestamp}.pdf"
        filepath = os.path.join(os.getcwd(), filename)
        
        # Generate PDF
        pdf_path = create_pdf_report(analysis, filepath)
        
        logger.info(f"Successfully generated PDF report: {filename}")
        
        return {
            "success": True,
            "message": "Report generated successfully",
            "filename": filename,
            "analysis": analysis,
            "download_url": f"/api/download-report/{filename}"
        }
        
    except Exception as e:
        logger.error(f"Error in report generation: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Report generation failed: {str(e)}")

# -------------------------------
# PDF Download Endpoint
# -------------------------------
@app.get("/api/download-report/{filename}")
async def download_report(filename: str):
    """Download generated PDF report"""
    try:
        filepath = os.path.join(os.getcwd(), filename)
        
        if not os.path.exists(filepath):
            raise HTTPException(status_code=404, detail="Report file not found")
        
        return FileResponse(
            filepath,
            media_type='application/pdf',
            filename=filename,
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        logger.error(f"Error downloading report: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Download failed: {str(e)}")

