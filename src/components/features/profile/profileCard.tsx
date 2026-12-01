interface ProfileCardProps {
    first_name?: string;
    last_name?: string;
    bio?: string;
    website?: string;
    location?: string;
    gender?: string;
    signedProfileImg?: string;
    current_weight?: number;
    height_cm?: number;
}

function ProfileCard (
    {
        first_name,
    last_name,
    bio,
    gender,
    website,
    location,
    signedProfileImg,
    current_weight,
    height_cm
}: ProfileCardProps
){
    return (
        <div className='text-white bg-black/40 w-full h-full flex flex-col items-center justify-center'>
            <div>
                <p>{first_name}</p>
                <p>{last_name}</p>
                <p>{gender}</p>
                <p>{bio}</p>
                <p>
                {current_weight}
                </p>
                <p>
                {height_cm}
                </p>
                <p>
                {signedProfileImg}
                </p>
                <p>
                </p>
                <p>
                {location}
                </p>
                <p>
                {website}
                </p>
            </div>
        </div>
    );
}
export default ProfileCard;