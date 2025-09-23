"""
Create a sample PDF document for testing
"""

from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
import os

def create_sample_pdf():
    # Create the PDF file path
    pdf_path = "sample_data/passenger_feedback_summary.pdf"
    
    # Create document
    doc = SimpleDocTemplate(pdf_path, pagesize=A4)
    story = []
    
    # Get styles
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=16,
        spaceAfter=30,
        alignment=1  # Center alignment
    )
    
    # Title
    title = Paragraph("KOCHI METRO PASSENGER FEEDBACK SUMMARY<br/>Quarter 3, 2025", title_style)
    story.append(title)
    story.append(Spacer(1, 12))
    
    # Content
    content = [
        "OVERVIEW:",
        "This quarterly report summarizes passenger feedback collected through various channels including mobile app reviews, station feedback kiosks, social media mentions, and direct customer service interactions. The analysis covers 15,234 feedback entries received between July-September 2025.",
        "",
        "SATISFACTION METRICS:",
        "Overall Satisfaction Score: 4.2/5.0 (84% satisfaction rate)",
        "Service Quality: 4.3/5.0",
        "Cleanliness: 4.1/5.0", 
        "Punctuality: 4.5/5.0",
        "Staff Behavior: 4.4/5.0",
        "Safety & Security: 4.6/5.0",
        "",
        "POSITIVE FEEDBACK HIGHLIGHTS:",
        "• Excellent punctuality and schedule adherence",
        "• Professional and helpful staff behavior",
        "• Clean and well-maintained stations",
        "• Efficient crowd management during peak hours",
        "• Modern facilities and comfortable journey experience",
        "• Effective COVID-19 safety protocols",
        "",
        "AREAS FOR IMPROVEMENT:",
        "• Air conditioning temperature control in some cars",
        "• Mobile network connectivity in underground sections",
        "• Parking availability at major stations",
        "• Frequency during early morning hours",
        "• Digital payment system occasionally slow",
        "",
        "PASSENGER DEMOGRAPHICS:",
        "Daily Commuters: 68%",
        "Occasional Travelers: 22%",
        "Tourists/Visitors: 10%",
        "",
        "Age Distribution:",
        "18-25 years: 35%",
        "26-40 years: 45%",
        "41-60 years: 15%",
        "Above 60 years: 5%",
        "",
        "FEEDBACK TRENDS:",
        "Mobile App Reviews: 4.3/5 stars (2,456 reviews)",
        "Station Kiosk Feedback: 87% positive",
        "Social Media Sentiment: 78% positive",
        "Customer Service Calls: 92% satisfaction",
        "",
        "ACTION ITEMS IMPLEMENTED:",
        "1. Enhanced AC maintenance schedule implemented",
        "2. Network boosters installed in 3 underground stations", 
        "3. Additional parking spaces arranged at 2 major stations",
        "4. Early morning service frequency increased by 15%",
        "5. Payment system hardware upgraded at all stations",
        "",
        "COMPARATIVE ANALYSIS:",
        "Q2 2025 Overall Satisfaction: 4.0/5.0",
        "Q3 2025 Overall Satisfaction: 4.2/5.0",
        "Improvement: +5% quarter-over-quarter",
        "",
        "RECOMMENDATIONS:",
        "• Continue focus on service quality improvements",
        "• Implement real-time passenger information systems",
        "• Expand digital payment options",
        "• Enhanced accessibility features for elderly passengers",
        "• Regular passenger satisfaction surveys",
        "",
        "CONCLUSION:",
        "Kochi Metro continues to maintain high passenger satisfaction levels with consistent improvements across all service parameters. The positive trend in feedback indicates successful implementation of passenger-centric initiatives and operational excellence."
    ]
    
    # Add content paragraphs
    for item in content:
        if item == "":
            story.append(Spacer(1, 12))
        elif item.endswith(":"):
            para = Paragraph(item, styles['Heading2'])
            story.append(para)
            story.append(Spacer(1, 6))
        else:
            para = Paragraph(item, styles['Normal'])
            story.append(para)
            story.append(Spacer(1, 6))
    
    # Build PDF
    doc.build(story)
    print(f"PDF created: {pdf_path}")

if __name__ == "__main__":
    create_sample_pdf()