module.exports=({config})=>{
 const fdroid=process.env.FREESUD_FDROID==='1';
 return {...config,android:{...config.android,blockedPermissions:[...config.android.blockedPermissions,...(fdroid?['android.permission.INTERNET','android.permission.ACCESS_NETWORK_STATE']:[])]},extra:{...config.extra,updateSource:fdroid?'fdroid':'github',feedbackEnabled:!fdroid}};
};
