import serial
import time

# See https://stackoverflow.com/a/38758773
ser = serial.Serial('/dev/cu.usbmodem1411', 9600)
latest='00'
def read_serial():
  global latest
  while (ser.in_waiting>0): #if incoming bytes are waiting to be read from the serial input buffer
	latest = ser.readline().strip()
  return latest
def read_buttons():
  return [int(x) for x in read_serial()]

while (True):
  print "buttons: ", read_buttons()
  time.sleep(5)

  