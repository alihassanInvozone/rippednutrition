from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from .models import Subscriber
from .serializers import SubscriberSerializer


class SubscribeView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SubscriberSerializer(data=request.data)
        if serializer.is_valid():
            subscriber, created = Subscriber.objects.get_or_create(
                email=serializer.validated_data['email'].lower(),
                defaults={'is_active': True}
            )
            if not created:
                subscriber.is_active = True
                subscriber.save()
            return Response({'message': 'Subscribed successfully.'}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
