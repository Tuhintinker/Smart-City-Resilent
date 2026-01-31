import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, Filter, Calendar, TrendingUp, TreePine, Wind, Droplets, Thermometer, Eye, BarChart3, Loader2 } from 'lucide-react';

// Report interfaces
interface Report {
  id: string;
  title: string;
  type: 'environmental' | 'green_space' | 'comprehensive';
  generatedAt: Date;
  content: ReportContent;
}

interface ReportContent {
  summary: string;
  keyMetrics: Array<{
    name: string;
    value: string;
    icon: any;
    trend?: 'up' | 'down' | 'stable';
  }>;
  sections: Array<{
    title: string;
    content: string;
    data?: any;
  }>;
  recommendations: string[];
}

const Reports = () => {
  const [reports, setReports] = useState<Report[]>([
    {
      id: '1',
      title: 'Environmental Analysis Report - March 2024',
      type: 'environmental',
      generatedAt: new Date('2024-03-15'),
      content: {
        summary: 'Comprehensive environmental analysis for Smart City monitoring',
        keyMetrics: [],
        sections: [],
        recommendations: []
      }
    },
    {
      id: '2',
      title: 'Green Space Optimization Report - Q1 2024',
      type: 'green_space',
      generatedAt: new Date('2024-03-10'),
      content: {
        summary: 'Green space analysis and optimization recommendations',
        keyMetrics: [],
        sections: [],
        recommendations: []
      }
    }
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  // Collect system data for AI analysis
  const collectSystemData = () => {
    return {
      environmental_analytics: {
        cities_monitored: ['Bengaluru', 'Mumbai', 'Delhi', 'Chennai'],
        metrics: ['AQI', 'Temperature', 'Humidity', 'Wind Speed', 'UV Index'],
        features: [
          'Real-time Air Quality Index monitoring',
          'Multi-city environmental data comparison',
          'Historical trend analysis with 30-day data',
          'Interactive charts and visualizations',
          'City-specific climate considerations'
        ],
        data_sources: [
          'Environmental monitoring stations',
          'Satellite data integration',
          'Weather databases',
          'Pollution tracking systems'
        ]
      },
      green_space_optimizer: {
        cities_analyzed: ['Bengaluru', 'Mumbai', 'Delhi'],
        optimization_types: [
          'Density View', 'Coverage View', 'Tree Distribution', 
          'Zone Types', 'Water Proximity', 'Heritage Zones'
        ],
        ai_integration: {
          model: 'Llama 3.3 70B',
          capabilities: [
            'Automated suggestion generation',
            'Context-aware recommendations',
            'City-specific analysis',
            'Real-time optimization'
          ]
        },
        green_space_categories: [
          'Parks and recreational areas',
          'Botanical gardens',
          'Forest reserves',
          'Lake parks',
          'Urban green infrastructure'
        ]
      },
      technical_architecture: {
        frontend: 'React with TypeScript',
        backend: 'FastAPI with Python',
        database: 'MongoDB',
        authentication: 'JWT-based',
        visualization: 'Chart.js',
        styling: 'Tailwind CSS'
      },
      performance_metrics: {
        environmental_coverage: '4 major cities',
        green_space_coverage: '15-24% city area',
        monitoring_frequency: 'Real-time',
        ai_model_accuracy: 'High with fallback mechanisms'
      }
    };
  };

  // Generate comprehensive report content (fallback for display)
  const generateReportContent = (): ReportContent => {
    const currentDate = new Date().toLocaleDateString();
    
    return {
      summary: `This comprehensive Smart City Resilience report provides detailed documentation and analysis of Environmental Analytics and Green Space Optimization systems. Generated on ${currentDate}, this report covers system capabilities, data insights, and strategic recommendations for urban sustainability.`,
      
      keyMetrics: [
        {
          name: 'Environmental Monitoring',
          value: '4 Cities',
          icon: Wind,
          trend: 'up'
        },
        {
          name: 'Air Quality Tracking',
          value: 'Real-time',
          icon: Droplets,
          trend: 'stable'
        },
        {
          name: 'Green Space Coverage',
          value: '15-24%',
          icon: TreePine,
          trend: 'up'
        },
        {
          name: 'Temperature Monitoring',
          value: '24/7',
          icon: Thermometer,
          trend: 'stable'
        }
      ],
      
      sections: [
        {
          title: 'AI-Generated Analysis',
          content: 'This report has been enhanced with AI-powered analysis using Groq\'s Llama 3.3 70B model for comprehensive insights and recommendations.',
        }
      ],
      
      recommendations: [
        'AI-powered recommendations will be generated based on current system data and performance metrics.'
      ]
    };
  };

  // Handle AI-powered report generation
  const handleGenerateReport = async () => {
    setIsGenerating(true);
    
    try {
      // Collect system data for AI analysis
      const systemData = collectSystemData();
      
      // Call AI-powered report generation API
      const response = await fetch('http://localhost:8000/api/generate-report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pages_data: systemData,
          report_type: 'comprehensive'
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        // Create report with AI analysis
        const aiAnalysis = result.analysis;
        
        const newReport: Report = {
          id: Date.now().toString(),
          title: `AI-Powered Smart City Report - ${new Date().toLocaleDateString()}`,
          type: 'comprehensive',
          generatedAt: new Date(),
          content: {
            summary: aiAnalysis.executive_summary,
            keyMetrics: [
              {
                name: 'Environmental Monitoring',
                value: '4 Cities',
                icon: Wind,
                trend: 'up'
              },
              {
                name: 'AI Analysis Quality',
                value: 'High',
                icon: BarChart3,
                trend: 'up'
              },
              {
                name: 'Green Space Coverage',
                value: '15-24%',
                icon: TreePine,
                trend: 'up'
              },
              {
                name: 'System Integration',
                value: 'Complete',
                icon: Eye,
                trend: 'stable'
              }
            ],
            sections: [
              {
                title: 'Executive Summary',
                content: aiAnalysis.executive_summary
              },
              {
                title: 'Key Insights',
                content: aiAnalysis.key_insights.map((insight: string, index: number) => 
                  `${index + 1}. ${insight}`
                ).join('\n\n')
              },
              {
                title: 'Technical Analysis - Environmental System',
                content: aiAnalysis.technical_analysis.environmental_system
              },
              {
                title: 'Technical Analysis - Green Space System',
                content: aiAnalysis.technical_analysis.green_space_system
              },
              {
                title: 'System Integration Benefits',
                content: aiAnalysis.technical_analysis.integration_benefits
              },
              {
                title: 'Performance Metrics',
                content: aiAnalysis.performance_metrics.map((metric: string, index: number) => 
                  `${index + 1}. ${metric}`
                ).join('\n\n')
              },
              {
                title: 'Future Outlook',
                content: aiAnalysis.future_outlook
              }
            ],
            recommendations: aiAnalysis.recommendations
          }
        };
        
        // Add PDF download info to the report
        (newReport as any).pdfDownloadUrl = result.download_url;
        (newReport as any).pdfFilename = result.filename;
        
        setReports(prev => [newReport, ...prev]);
        setSelectedReport(newReport);
        
        // Show success message
        alert(`AI-powered report generated successfully! PDF available for download.`);
      }
      
    } catch (error) {
      console.error('Error generating AI report:', error);
      
      // Fallback to local report generation
      const newReport: Report = {
        id: Date.now().toString(),
        title: `Smart City Report (Fallback) - ${new Date().toLocaleDateString()}`,
        type: 'comprehensive',
        generatedAt: new Date(),
        content: generateReportContent()
      };
      
      setReports(prev => [newReport, ...prev]);
      setSelectedReport(newReport);
      
      alert('AI service unavailable. Generated local report instead.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle report download (PDF or text)
  const handleDownloadReport = async (report: Report) => {
    // Check if this is an AI-generated report with PDF
    const pdfDownloadUrl = (report as any).pdfDownloadUrl;
    const pdfFilename = (report as any).pdfFilename;
    
    if (pdfDownloadUrl && pdfFilename) {
      try {
        // Download PDF from server
        const response = await fetch(`http://localhost:8000${pdfDownloadUrl}`);
        if (response.ok) {
          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = pdfFilename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
          return;
        }
      } catch (error) {
        console.error('Error downloading PDF:', error);
        alert('PDF download failed. Downloading as text instead.');
      }
    }
    
    // Fallback to text download
    const reportText = `
${report.title}
Generated: ${report.generatedAt.toLocaleString()}

SUMMARY:
${report.content.summary}

KEY METRICS:
${report.content.keyMetrics.map(metric => `• ${metric.name}: ${metric.value}`).join('\n')}

DETAILED SECTIONS:
${report.content.sections.map(section => `
${section.title.toUpperCase()}:
${section.content}
`).join('\n')}

RECOMMENDATIONS:
${report.content.recommendations.map((rec, index) => `${index + 1}. ${rec}`).join('\n')}
    `;
    
    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.title.replace(/[^a-z0-9]/gi, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Smart City Reports</h1>
          <p className="mt-1 text-sm text-gray-500">
            Generate comprehensive documentation for Environmental Analysis and Green Space Optimization
          </p>
        </div>
        <button 
          onClick={handleGenerateReport}
          disabled={isGenerating}
          className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGenerating ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <FileText className="h-4 w-4 mr-2" />
          )}
          {isGenerating ? 'Generating...' : 'Generate Report'}
        </button>
      </div>

      {/* Report Generation Status */}
      {isGenerating && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center">
            <Loader2 className="h-5 w-5 text-blue-600 animate-spin mr-3" />
            <div>
              <h3 className="text-sm font-medium text-blue-800">Generating Comprehensive Report</h3>
              <p className="text-sm text-blue-600">Analyzing Environmental Analytics and Green Space Optimization systems...</p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Reports */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-medium text-gray-900">Generated Reports</h2>
          <button className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg">
            <Filter className="h-5 w-5" />
          </button>
        </div>
        
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="flex items-center flex-1">
                <div className="flex-shrink-0">
                  {report.type === 'environmental' ? (
                    <Wind className="h-5 w-5 text-blue-600" />
                  ) : report.type === 'green_space' ? (
                    <TreePine className="h-5 w-5 text-green-600" />
                  ) : (
                    <BarChart3 className="h-5 w-5 text-purple-600" />
                  )}
                </div>
                <div className="ml-3 flex-1">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-900">{report.title}</p>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedReport(selectedReport?.id === report.id ? null : report)}
                        className="px-3 py-1 text-xs bg-indigo-100 text-indigo-700 rounded-full hover:bg-indigo-200"
                      >
                        {selectedReport?.id === report.id ? 'Hide' : 'View'}
                      </button>
                      <button
                        onClick={() => handleDownloadReport(report)}
                        className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-200 rounded-lg"
                        title={(report as any).pdfDownloadUrl ? 'Download PDF Report' : 'Download Text Report'}
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-1 text-xs text-gray-500">
                    <div className="flex items-center">
                      <Calendar className="h-3 w-3 mr-1" />
                      Generated on {report.generatedAt.toLocaleDateString()}
                    </div>
                    {(report as any).pdfDownloadUrl && (
                      <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                        PDF Available
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Report Details */}
      {selectedReport && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-xl shadow-sm border border-gray-100"
        >
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{selectedReport.title}</h3>
            <p className="text-gray-600">{selectedReport.content.summary}</p>
          </div>

          {/* Key Metrics */}
          <div className="mb-8">
            <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Key Metrics
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {selectedReport.content.keyMetrics.map((metric, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <metric.icon className="h-5 w-5 text-indigo-600" />
                    {metric.trend && (
                      <TrendingUp className={`h-4 w-4 ${
                        metric.trend === 'up' ? 'text-green-500' : 
                        metric.trend === 'down' ? 'text-red-500' : 'text-gray-500'
                      }`} />
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{metric.name}</p>
                  <p className="text-lg font-semibold text-gray-900">{metric.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Report Sections */}
          <div className="mb-8">
            <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <FileText className="h-5 w-5 mr-2" />
              Detailed Documentation
            </h4>
            <div className="space-y-6">
              {selectedReport.content.sections.map((section, index) => (
                <div key={index} className="border-l-4 border-indigo-500 pl-4">
                  <h5 className="text-md font-medium text-gray-900 mb-3">{section.title}</h5>
                  <div className="text-sm text-gray-700 whitespace-pre-line leading-relaxed">
                    {section.content}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div>
            <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Eye className="h-5 w-5 mr-2" />
              Strategic Recommendations
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedReport.content.recommendations.map((recommendation, index) => (
                <div key={index} className="bg-gradient-to-r from-indigo-50 to-blue-50 p-4 rounded-lg border border-indigo-100">
                  <div className="flex items-start">
                    <span className="flex-shrink-0 w-6 h-6 bg-indigo-600 text-white text-xs font-bold rounded-full flex items-center justify-center mr-3 mt-0.5">
                      {index + 1}
                    </span>
                    <p className="text-sm text-gray-700">{recommendation}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Reports;