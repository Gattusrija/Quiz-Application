from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from .gemini_service import get_mcqs_from_gemini
from .models import QuizHistory
import json

@login_required
def quiz_start(request):
    return render(request, 'quiz/quiz_start.html')

@login_required
def fetch_questions(request):
    topic = request.GET.get('topic', 'General Knowledge')
    questions = get_mcqs_from_gemini(topic)
    return JsonResponse({'questions': questions})

@login_required
def save_score(request):
    if request.method == 'POST':
        data = json.loads(request.body)
        topic = data.get('topic')
        score = data.get('score')
        total = data.get('total')
        
        QuizHistory.objects.create(
            user=request.user,
            topic=topic,
            score=score,
            total_questions=total
        )
        return JsonResponse({'status': 'success'})
    return JsonResponse({'status': 'error'}, status=400)

@login_required
def quiz_history(request):
    history = QuizHistory.objects.filter(user=request.user).order_by('-created_at')
    return render(request, 'quiz/quiz_history.html', {'history': history})
