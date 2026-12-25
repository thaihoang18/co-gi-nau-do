import { View, Text, Button, Alert, Image, ScrollView } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
  uploadImage,
  type Detection,
} from '../services/image-api';
import { router } from "expo-router";
import {
    getIngredientName,
    SELECTABLE_INGREDIENTS
} from "../constants/ingredients";

export default function HomeScreen(){

  const [ingredients, setIngredients] = useState<string[]>([]);

  const [isEditingIngredient, setIsEditingIngredient] =
    useState(false);

  const [confirmedIngredient, setConfirmedIngredient] =
    useState<string | null>(null);
  
  const [isAddingManually, setIsAddingManually] = useState(false);  

  const [imageSize, setImageSize] = useState<{ width: number; height: number; } | null>(null);
  const [detections, setDetections] = useState<Detection[] | null>(null);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const previewWidth = 300;
  const previewHeight = 300;
  const scale = imageSize
    ? Math.min(
      previewWidth / imageSize.width,
      previewHeight / imageSize.height
    )
    : 0;

  const offsetX = imageSize
    ? (previewWidth - imageSize.width * scale) / 2
    : 0;
  const offsetY = imageSize
    ? (previewHeight - imageSize.height * scale) / 2
    : 0;
  
  // Chọn dự đoán có độ tin cậy cao nhất trong các nguyên liệu cần xác nhận.
  const bestDetection = detections
    ?.filter(item =>
        SELECTABLE_INGREDIENTS.some(
            ([label]) => label === item.name.trim().toLowerCase()
        )
    )
    .reduce<Detection | null>((best, current) => {
        return best === null ||
            current.confidence > best.confidence
            ? current
            : best;
    }, null) ?? null;
    
  async function handleTakePhoto() {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();

        if (!permission.granted) {
          Alert.alert("Chưa thể truy cập camera", "Bạn cần cấp quyền truy cập camera để chụp ảnh thực phẩm");
          return;
          }

        const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        });

        if(result.canceled) {
        return;
        }

        const photo = result.assets[0];
        setImageUri(photo.uri);
        setIsEditingIngredient(false);
        setDetections(null);
        setConfirmedIngredient(null);
        setImageSize(null);
        console.log("Ảnh đã chụp:", photo);
        } catch {
        Alert.alert("Lỗi", "Đã xảy ra lỗi khi truy cập camera");
        }
    }

  async function handleUploadImage() {
    if (!imageUri || isUploading) {
    return;
    }
    setDetections(null);
    setConfirmedIngredient(null);
    setIsUploading(true);
    setIsEditingIngredient(false);
    setImageSize(null);
    try {
      const data = await uploadImage(imageUri);
      setDetections(data.detections);
      setImageSize({
      width: data.image_width,
      height: data.image_height,
    });
    } catch (error) {
      Alert.alert(
      'Gửi ảnh thất bại',
      error instanceof Error ? error.message : 'Có lỗi xảy ra.'
    );
    } finally {
      setIsUploading(false);
      }
    }

  async function handleChoosePhoto() {
      try {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.8,
        });

        if (result.canceled) {
          return;
        }

        const photo = result.assets[0];

        setImageUri(photo.uri);
        setIsEditingIngredient(false);
        setDetections(null);
        setConfirmedIngredient(null);
        setImageSize(null);
      }catch{
        Alert.alert("Lỗi", "Đã xảy ra lỗi khi truy cập thư viện ảnh");
      }
    }
  
  function handleFindRecipes() {
    if (ingredients.length === 0) {
        return;
    }

    // Chuyển sang màn hình tìm món và truyền danh sách nguyên liệu
    router.push({
        pathname: "/recipes",
        params: {
            ingredients: ingredients.join(",")
        }
    });
  }

    
  function handleManualAddIngredient(label: string) {
    // Thêm nguyên liệu và tránh trùng lặp
    setIngredients(previous =>
        previous.includes(label)
            ? previous
            : [...previous, label]
    );

    setIsAddingManually(false);
  }

  function handleRemoveIngredient(label: string) {
    setIngredients(previous =>
        previous.filter(item => item !== label)
    );
  }

  function handleConfirmIngredient() {
    if (bestDetection === null) {
        return;
    }

    // Lưu nhãn nguyên liệu được xác nhận
    setConfirmedIngredient(
        bestDetection.name.trim().toLowerCase()
    );

    setIsEditingIngredient(false);
    }

  function handleCorrectIngredient(label: string) {
    // Lưu nguyên liệu do người dùng lựa chọn
    setConfirmedIngredient(label);

    // Đóng danh sách lựa chọn
    setIsEditingIngredient(false);
    }

  function handleAddIngredient() {
    if (confirmedIngredient === null) {
        return;
    }

    // Thêm nguyên liệu nếu chưa tồn tại trong danh sách
    setIngredients(previous =>
        previous.includes(confirmedIngredient)
            ? previous
            : [...previous, confirmedIngredient]
    );

    // Reset ảnh hiện tại để chuẩn bị lượt quét tiếp theo
    setImageUri(null);
    setImageSize(null);
    setDetections(null);
    setConfirmedIngredient(null);
    setIsEditingIngredient(false);
}

    return(
        <ScrollView contentContainerStyle={{ padding: 16 }}>
            <Text>Chụp ảnh thực phẩm</Text>
            <View style={{ height: 16 }} />
            <Button title ="Chụp ảnh" 
                    onPress={handleTakePhoto}
                    disabled={isUploading}/>
            <View style={{ height: 16 }} />
            <Button title ="Chọn ảnh từ thư viện"
                    onPress={handleChoosePhoto}
                    disabled={isUploading}/>
            <View style={{ height: 16 }} />
           {imageUri !== null && (
            <View style={{
                    width: previewWidth,
                    height: previewHeight,
                    marginTop: 16,
                    position: 'relative',}}>
              <Image
                    source={{ uri: imageUri }}
                    style={{
                    width: previewWidth,
                    height: previewHeight,}}
                    resizeMode="contain"/>
            {imageSize !== null &&
                    detections?.map((item, index) => {
                    const [x1, y1, x2, y2] = item.bbox;
            return (
            <View
            key={index}
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: offsetX + x1 * scale,
              top: offsetY + y1 * scale,
              width: (x2 - x1) * scale,
              height: (y2 - y1) * scale,
              borderWidth: 2,
              borderColor: '#00a040',}}>
            <Text
              numberOfLines={1}
              style={{
              position: 'absolute',
              top: 0,
              left: 0,
              backgroundColor: '#00a040',
              color: '#ffffff',
              fontSize: 10,
              paddingHorizontal: 3,
              }}
              >
              {index + 1}. {getIngredientName(item.name)}
              </Text>
              </View>);
            })}
            </View>
            )}
            <View style={{ height: 16 }} />
            <Button
            title={isUploading ? 'Đang gửi...' : 'Gửi ảnh'}
            onPress={handleUploadImage}
            disabled={!imageUri || isUploading}
            />
            {imageSize !== null && (
              <Text>
                Kích thước ảnh: {imageSize.width} x {imageSize.height}
              </Text>
            )}
            {detections !== null && (
            <View style={{ marginTop: 20 }}>
                <Text style={{ fontSize: 20, fontWeight: 'bold' }}>
                 Kết quả nhận diện
                </Text>
            {detections.length === 0 ? (
            <Text>Không phát hiện đối tượng ở ngưỡng hiện tại.</Text>
            ) : (
                  detections.map((item, index) => (
                  <View
                   key={index}
                   style={{ marginTop: 12 }}
                  >
                        <Text>
                        {index + 1}. {getIngredientName(item.name)}
                        </Text>
                        <Text>
                        Confidence: {(item.confidence * 100).toFixed(1)}%
                        </Text>
                    </View>
                    ))
                  )}
           </View>
            )}
        {bestDetection !== null && (
        <View style={{ marginTop: 20 }}>
          <Text style={{ fontSize: 20, fontWeight: "bold" }}>
            Xác nhận nguyên liệu
          </Text>

          <Text>
            Đây có phải là {getIngredientName(bestDetection.name)} không?
          </Text>

          <Button
            title="Xác nhận đúng"
            onPress={handleConfirmIngredient}
            disabled={confirmedIngredient !== null}
          />

          <View style={{ height: 8 }} />

          <Button
          title="Sửa nguyên liệu"
          onPress={() => setIsEditingIngredient(true)}
          />

        {isEditingIngredient && (
        <View style={{ marginTop: 12 }}>
        <Text>Chọn nguyên liệu chính xác:</Text>

        {SELECTABLE_INGREDIENTS.map(([label, name]) => (
            <View key={label} style={{ marginTop: 8 }}>
                <Button
                    title={name}
                    onPress={() => handleCorrectIngredient(label)}
                />
            </View>
            ))}
          </View>
        )}

          {confirmedIngredient !== null && (
            <Text style={{ color: "green", marginTop: 8 }}>
                Đã xác nhận: {getIngredientName(confirmedIngredient)}
            </Text>
          )}
          {confirmedIngredient !== null && (
        <View style={{ marginTop: 12 }}>
        <Button
            title="Thêm vào danh sách"
            onPress={handleAddIngredient}
          />
        </View>
        )}
        </View>
        )}
        <View style={{ marginTop: 24 }}>
    <Text style={{ fontSize: 20, fontWeight: "bold" }}>
        Nguyên liệu hiện có ({ingredients.length})
    </Text>
    <View style={{ marginTop: 12 }}>
    <Button
        title="Thêm nguyên liệu thủ công"
        onPress={() => setIsAddingManually(!isAddingManually)}
    />

    {isAddingManually &&
        SELECTABLE_INGREDIENTS.map(([label, name]) => (
            <View key={label} style={{ marginTop: 8 }}>
                <Button
                    title={name}
                    disabled={ingredients.includes(label)}
                    onPress={() => handleManualAddIngredient(label)}
                />
            </View>
        ))
    }
    </View>
    {ingredients.length === 0 ? (
        <Text>Chưa có nguyên liệu nào.</Text>
    ) : (
        ingredients.map((label, index) => (
        <View
        key={label}
        style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 8
        }}
        >
        <Text>
            {index + 1}. {getIngredientName(label)}
        </Text>

        <Button
            title="Xóa"
            color="red"
            onPress={() => handleRemoveIngredient(label)}
        />
        </View>
        ))
      )}
    </View>
    <View style={{ marginTop: 24 }}>
    <Button
        title="Tìm món ăn phù hợp"
        onPress={handleFindRecipes}
        disabled={
            ingredients.length === 0 ||
            isUploading ||
            confirmedIngredient !== null
        }
    />
    </View>
       </ScrollView>
    )
}
